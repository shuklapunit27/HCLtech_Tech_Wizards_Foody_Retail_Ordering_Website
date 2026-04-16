using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Foody.API.Data;
using Foody.API.Models;
using Microsoft.EntityFrameworkCore;
using System.Security.Cryptography;

namespace Foody.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;

        public AuthController(ApplicationDbContext context, IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        public class LoginRequest { public string Email { get; set; } = string.Empty; public string Password { get; set; } = string.Empty; }
        public class RegisterRequest { public string Name { get; set; } = string.Empty; public string Email { get; set; } = string.Empty; public string Password { get; set; } = string.Empty; public string Role { get; set; } = "Customer"; }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterRequest request)
        {
            if (await _context.Users.AnyAsync(u => u.Email == request.Email))
                return BadRequest("User already exists.");

            var user = new User
            {
                Email = request.Email,
                PasswordHash = request.Password, 
                Role = "Customer", // Hardcoded per requirements
                Address = "Not provided"
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return Ok(new { Message = "Registration successful" });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == request.Email && u.PasswordHash == request.Password);
            if (user == null)
            {
                // check if it's the requested hardcoded test credentials as a fallback
                if (request.Email == "admin@foody.com" && request.Password == "admin123") {
                    user = new User { Email = "admin@foody.com", PasswordHash="admin123", Role = "Admin", Address="Admin HQ" };
                    _context.Users.Add(user);
                    await _context.SaveChangesAsync();
                } 
                else if (request.Email == "customer@foody.com" && request.Password == "customer123") {
                    user = new User { Email = "customer@foody.com", PasswordHash="customer123", Role = "Customer", Address="Customer Home" };
                    _context.Users.Add(user);
                    await _context.SaveChangesAsync();
                }
                else {
                    return Unauthorized("Invalid credentials.");
                }
            }

            var tokenHandler = new JwtSecurityTokenHandler();
            var keyStr = _configuration["Jwt:Key"] ?? "ThisIsASecretKeyForJwtAuthenticationInFoodyApp2026";
            var key = Encoding.ASCII.GetBytes(keyStr);
            
            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim(ClaimTypes.Email, user.Email),
                new Claim(ClaimTypes.Role, user.Role)
            };

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),
                Expires = DateTime.UtcNow.AddDays(7),
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature),
                Issuer = _configuration["Jwt:Issuer"],
                Audience = _configuration["Jwt:Audience"]
            };

            var token = tokenHandler.CreateToken(tokenDescriptor);
            return Ok(new { Token = tokenHandler.WriteToken(token), User = new { user.Id, user.Email, user.Role } });
        }
    }
}
