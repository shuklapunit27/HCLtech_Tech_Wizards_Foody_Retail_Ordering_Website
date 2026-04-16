using Microsoft.EntityFrameworkCore;
using Foody.API.Models;

namespace Foody.API.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

        public DbSet<User> Users { get; set; }
        public DbSet<Category> Categories { get; set; }
        public DbSet<Product> Products { get; set; }
        public DbSet<ProductVariant> ProductVariants { get; set; }
        public DbSet<Order> Orders { get; set; }
        public DbSet<OrderItem> OrderItems { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configure decimal precision
            modelBuilder.Entity<ProductVariant>()
                .Property(p => p.Price)
                .HasColumnType("decimal(18,2)");
                
            modelBuilder.Entity<Order>()
                .Property(o => o.TotalAmount)
                .HasColumnType("decimal(18,2)");
                
            modelBuilder.Entity<OrderItem>()
                .Property(o => o.Price)
                .HasColumnType("decimal(18,2)");

            // Seed Categories
            modelBuilder.Entity<Category>().HasData(
                new Category { Id = 1, Name = "Pizza" },
                new Category { Id = 2, Name = "Cold Drinks" },
                new Category { Id = 3, Name = "Breads" }
            );

            // Seed Products
            modelBuilder.Entity<Product>().HasData(
                // Pizzas
                new Product { Id = 1, CategoryId = 1, Name = "Margherita Pizza", Description = "Classic cheese and tomato pizza.", ImageUrl = "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=500&q=60" },
                new Product { Id = 2, CategoryId = 1, Name = "Pepperoni Pizza", Description = "Spicy pepperoni piled high.", ImageUrl = "https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=500&q=60" },
                new Product { Id = 3, CategoryId = 1, Name = "Veg Supreme", Description = "Loaded with fresh vegetables.", ImageUrl = "https://images.unsplash.com/photo-1585238342024-78d387f4a707?auto=format&fit=crop&w=500&q=60" },
                new Product { Id = 4, CategoryId = 1, Name = "Chicken Tikka", Description = "Marinated chicken chunks and spices.", ImageUrl = "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=500&q=60" },
                new Product { Id = 5, CategoryId = 1, Name = "Mexican Wave", Description = "Jalapenos, corn, and bell peppers.", ImageUrl = "https://images.unsplash.com/photo-1506280754576-f6fa8a873ce4?auto=format&fit=crop&w=500&q=60" },
                new Product { Id = 6, CategoryId = 1, Name = "Farmhouse", Description = "Onions, capsicum, tomato & mushroom.", ImageUrl = "https://images.unsplash.com/photo-1604381536136-eb29b3531fb5?auto=format&fit=crop&w=500&q=60" },
                
                // Cold Drinks
                new Product { Id = 7, CategoryId = 2, Name = "Classic Cola", Description = "Refreshing fizzy dark cola.", ImageUrl = "https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=500&q=60" },
                new Product { Id = 8, CategoryId = 2, Name = "Orange Soda", Description = "Sweet citrus soda.", ImageUrl = "https://images.unsplash.com/photo-1624517452488-04869289c4ca?auto=format&fit=crop&w=500&q=60" },
                new Product { Id = 9, CategoryId = 2, Name = "Lemon Lime fizz", Description = "Clear crisp lime flavor.", ImageUrl = "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=500&q=60" },
                new Product { Id = 10, CategoryId = 2, Name = "Root Beer", Description = "Traditional sweet root taste.", ImageUrl = "https://images.unsplash.com/photo-1581006571597-21a4f00d8653?auto=format&fit=crop&w=500&q=60" },
                new Product { Id = 11, CategoryId = 2, Name = "Iced Tea", Description = "Chilled peach tea.", ImageUrl = "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=500&q=60" },
                
                // Breads
                new Product { Id = 12, CategoryId = 3, Name = "Garlic Bread", Description = "Oven baked buttery garlic bread.", ImageUrl = "https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?auto=format&fit=crop&w=500&q=60" },
                new Product { Id = 13, CategoryId = 3, Name = "Cheesy Garlic Bread", Description = "Loaded with mozzarella.", ImageUrl = "https://images.unsplash.com/photo-1606346205831-27bf62ac0a45?auto=format&fit=crop&w=500&q=60" },
                new Product { Id = 14, CategoryId = 3, Name = "Stuffed Garlic Bread", Description = "Jalapeno and corn stuffed bread.", ImageUrl = "https://images.unsplash.com/photo-1619535860434-ba1f9dd971bf?auto=format&fit=crop&w=500&q=60" },
                new Product { Id = 15, CategoryId = 3, Name = "Baguette", Description = "Classic French stick bread.", ImageUrl = "https://images.unsplash.com/photo-1586444248902-2f64eddc13df?auto=format&fit=crop&w=500&q=60" },
                
                // Additional 6 Pizzas
                new Product { Id = 16, CategoryId = 1, Name = "BBQ Chicken", Description = "Sweet and smoky BBQ chicken pizza.", ImageUrl = "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=500&q=60" },
                new Product { Id = 17, CategoryId = 1, Name = "Hawaiian", Description = "Pineapple and ham on a classic crust.", ImageUrl = "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=500&q=60" },
                
                // Additional 2 Cold Drinks
                new Product { Id = 18, CategoryId = 2, Name = "Vanilla Shake", Description = "Thick, creamy vanilla goodness.", ImageUrl = "https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=500&q=60" },
                
                // Additional 2 Breads
                new Product { Id = 19, CategoryId = 3, Name = "Focaccia", Description = "Italian flatbread topped with herbs.", ImageUrl = "https://images.unsplash.com/photo-1595150820087-4c4c23dbfa5a?auto=format&fit=crop&w=500&q=60" },
                new Product { Id = 20, CategoryId = 3, Name = "Breadsticks", Description = "Crispy outside, soft inside.", ImageUrl = "https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?auto=format&fit=crop&w=500&q=60" }
            );

            // Generate Variants
            var variants = new List<ProductVariant>();
            int variantId = 1;
            
            // Generate Small and Medium for all 20 products
            for (int i = 1; i <= 20; i++)
            {
                decimal basePrice = i <= 6 ? 199m : (i <= 11 ? 49m : 99m);
                
                variants.Add(new ProductVariant { Id = variantId++, ProductId = i, Size = "Small", Price = basePrice, StockQuantity = 20 });
                variants.Add(new ProductVariant { Id = variantId++, ProductId = i, Size = "Medium", Price = basePrice + (i<=6 ? 100m : 50m), StockQuantity = 15 });
            }

            modelBuilder.Entity<ProductVariant>().HasData(variants);
        }
    }
}
