using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Foody.API.Data;
using Foody.API.Models;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace Foody.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Customer")]
    public class OrdersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public OrdersController(ApplicationDbContext context)
        {
            _context = context;
        }

        public class OrderItemDto { public int ProductVariantId { get; set; } public int Quantity { get; set; } }
        public class PlaceOrderRequest { public List<OrderItemDto> Items { get; set; } = new(); public string DeliveryAddress { get; set; } = string.Empty; }

        [HttpPost("place")]
        public async Task<IActionResult> PlaceOrder([FromBody] PlaceOrderRequest request)
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdStr, out int userId)) return Unauthorized();

            if (request.Items == null || !request.Items.Any()) return BadRequest("Cart is empty.");

            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                decimal totalAmount = 0;
                var orderItems = new List<OrderItem>();

                foreach (var item in request.Items)
                {
                    // Atomic decrement via raw SQL
                    var rowsAffected = await _context.Database.ExecuteSqlInterpolatedAsync(
                        $"UPDATE ProductVariants SET StockQuantity = StockQuantity - {item.Quantity} WHERE Id = {item.ProductVariantId} AND StockQuantity >= {item.Quantity}");
                    
                    if (rowsAffected == 0)
                    {
                        await transaction.RollbackAsync();
                        return BadRequest($"Insufficient stock for variant ID {item.ProductVariantId}");
                    }

                    // Get price for record
                    var variant = await _context.ProductVariants.FindAsync(item.ProductVariantId);
                    if (variant == null)
                    {
                        await transaction.RollbackAsync();
                        return BadRequest("Invalid product variant.");
                    }

                    var itemPrice = variant.Price * item.Quantity;
                    totalAmount += itemPrice;

                    orderItems.Add(new OrderItem
                    {
                        ProductVariantId = item.ProductVariantId,
                        Quantity = item.Quantity,
                        Price = variant.Price
                    });
                }

                var order = new Order
                {
                    UserId = userId,
                    OrderDate = DateTime.UtcNow,
                    TotalAmount = totalAmount,
                    DeliveryAddress = request.DeliveryAddress,
                    Status = "Placed",
                    Items = orderItems
                };

                _context.Orders.Add(order);
                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return Ok(new { Message = "Order placed successfully", OrderId = order.Id });
            }
            catch (Exception)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, "An error occurred while placing the order.");
            }
        }

        [HttpGet("history")]
        public async Task<IActionResult> GetOrderHistory()
        {
            var userIdStr = User.FindFirstValue(ClaimTypes.NameIdentifier);
            if (!int.TryParse(userIdStr, out int userId)) return Unauthorized();

            var orders = await _context.Orders
                .Where(o => o.UserId == userId)
                .Include(o => o.Items)
                .ThenInclude(i => i.ProductVariant)
                .ThenInclude(v => v.Product)
                .OrderByDescending(o => o.OrderDate)
                .ToListAsync();

            return Ok(orders);
        }
    }
}
