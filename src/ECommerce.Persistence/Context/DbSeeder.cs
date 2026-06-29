using ECommerce.Domain.Entities;
using ECommerce.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace ECommerce.Persistence.Context;

public static class DbSeeder
{
    public static async Task SeedAsync(IServiceProvider serviceProvider)
    {
        using var scope = serviceProvider.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var logger = scope.ServiceProvider.GetRequiredService<ILogger<AppDbContext>>();

        try
        {
            await context.Database.MigrateAsync();

            if (!await context.Users.AnyAsync())
            {
                var admin = new User
                {
                    FirstName = "Admin",
                    LastName = "User",
                    Email = "admin@ecommerce.com",
                    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@123"),
                    PhoneNumber = "0123456789",
                    Role = UserRole.Admin,
                    IsActive = true
                };
                context.Users.Add(admin);
                await context.SaveChangesAsync();
                logger.LogInformation("Admin user seeded.");
            }

            if (!await context.Categories.AnyAsync())
            {
                var categories = new[]
                {
                    new Category { Name = "Electronics", Slug = "electronics", Description = "Electronic devices and accessories", IsActive = true },
                    new Category { Name = "Clothing", Slug = "clothing", Description = "Fashion and apparel", IsActive = true },
                    new Category { Name = "Books", Slug = "books", Description = "Books and literature", IsActive = true },
                    new Category { Name = "Home & Garden", Slug = "home-garden", Description = "Home and garden products", IsActive = true },
                    new Category { Name = "Sports", Slug = "sports", Description = "Sports and outdoor equipment", IsActive = true }
                };
                context.Categories.AddRange(categories);
                await context.SaveChangesAsync();
                logger.LogInformation("Categories seeded.");
            }

            if (!await context.Brands.AnyAsync())
            {
                var brands = new[]
                {
                    new Brand { Name = "Apple", Slug = "apple", Description = "Apple Inc.", IsActive = true },
                    new Brand { Name = "Samsung", Slug = "samsung", Description = "Samsung Electronics", IsActive = true },
                    new Brand { Name = "Nike", Slug = "nike", Description = "Nike Inc.", IsActive = true },
                    new Brand { Name = "Adidas", Slug = "adidas", Description = "Adidas AG", IsActive = true },
                    new Brand { Name = "Sony", Slug = "sony", Description = "Sony Corporation", IsActive = true }
                };
                context.Brands.AddRange(brands);
                await context.SaveChangesAsync();
                logger.LogInformation("Brands seeded.");
            }

            if (!await context.Products.AnyAsync())
            {
                var electronicsId = (await context.Categories.FirstAsync(c => c.Slug == "electronics")).Id;
                var clothingId = (await context.Categories.FirstAsync(c => c.Slug == "clothing")).Id;
                var appleId = (await context.Brands.FirstAsync(b => b.Slug == "apple")).Id;
                var samsungId = (await context.Brands.FirstAsync(b => b.Slug == "samsung")).Id;
                var nikeId = (await context.Brands.FirstAsync(b => b.Slug == "nike")).Id;

                var products = new[]
                {
                    new Product
                    {
                        Name = "iPhone 15 Pro", Slug = "iphone-15-pro", Sku = "IPH-15-PRO",
                        Description = "The most powerful iPhone ever with A17 Pro chip.",
                        Price = 1199.99m, DiscountPrice = 1099.99m,
                        CategoryId = electronicsId, BrandId = appleId,
                        IsActive = true, IsFeatured = true,
                        Images = new List<ProductImage>
                        {
                            new() { ImageUrl = "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=400", IsMain = true, SortOrder = 1 }
                        }
                    },
                    new Product
                    {
                        Name = "Samsung Galaxy S24", Slug = "samsung-galaxy-s24", Sku = "SAM-S24",
                        Description = "Next generation Galaxy with AI features.",
                        Price = 899.99m, CategoryId = electronicsId, BrandId = samsungId,
                        IsActive = true, IsFeatured = true,
                        Images = new List<ProductImage>
                        {
                            new() { ImageUrl = "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400", IsMain = true, SortOrder = 1 }
                        }
                    },
                    new Product
                    {
                        Name = "Nike Air Max 2024", Slug = "nike-air-max-2024", Sku = "NIKE-AM-2024",
                        Description = "Premium running shoes with advanced cushioning.",
                        Price = 189.99m, DiscountPrice = 159.99m,
                        CategoryId = clothingId, BrandId = nikeId,
                        IsActive = true, IsFeatured = false,
                        Images = new List<ProductImage>
                        {
                            new() { ImageUrl = "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400", IsMain = true, SortOrder = 1 }
                        }
                    }
                };

                context.Products.AddRange(products);
                await context.SaveChangesAsync();

                foreach (var product in products)
                {
                    context.Inventories.Add(new Inventory
                    {
                        ProductId = product.Id,
                        Quantity = 100,
                        LowStockThreshold = 10
                    });
                }
                await context.SaveChangesAsync();
                logger.LogInformation("Products seeded.");
            }
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "An error occurred while seeding the database.");
        }
    }
}
