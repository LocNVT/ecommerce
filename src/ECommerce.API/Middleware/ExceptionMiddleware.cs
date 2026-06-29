using System.Net;
using System.Text.Json;
using ECommerce.Application.Common.Exceptions;
using AppValidationException = ECommerce.Application.Common.Exceptions.ValidationException;

namespace ECommerce.API.Middleware;

public class ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger)
{
    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Unhandled exception: {Message}", ex.Message);
            await HandleExceptionAsync(context, ex);
        }
    }

    private static async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        context.Response.ContentType = "application/json";

        int statusCode;
        string message;
        List<string> errors;

        switch (exception)
        {
            case AppValidationException ve:
                statusCode = 422;
                message = ve.Message;
                errors = ve.ValidationErrors;
                break;
            case NotFoundException nfe:
                statusCode = 404;
                message = nfe.Message;
                errors = new();
                break;
            case UnauthorizedException ue:
                statusCode = 401;
                message = ue.Message;
                errors = new();
                break;
            case ForbiddenException fe:
                statusCode = 403;
                message = fe.Message;
                errors = new();
                break;
            case ConflictException ce:
                statusCode = 409;
                message = ce.Message;
                errors = new();
                break;
            case AppException ae:
                statusCode = ae.StatusCode;
                message = ae.Message;
                errors = new();
                break;
            default:
                statusCode = 500;
                message = "An unexpected error occurred.";
                errors = new();
                break;
        }

        context.Response.StatusCode = statusCode;

        var response = new
        {
            success = false,
            message,
            errors,
            statusCode
        };

        await context.Response.WriteAsync(JsonSerializer.Serialize(response, new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        }));
    }
}
