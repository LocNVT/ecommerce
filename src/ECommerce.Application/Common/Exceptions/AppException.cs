namespace ECommerce.Application.Common.Exceptions;

public class AppException : Exception
{
    public int StatusCode { get; }
    public AppException(string message, int statusCode = 400) : base(message)
    {
        StatusCode = statusCode;
    }
}

public class NotFoundException : AppException
{
    public NotFoundException(string name, object key)
        : base($"{name} with id '{key}' was not found.", 404) { }
}

public class UnauthorizedException : AppException
{
    public UnauthorizedException(string message = "Unauthorized") : base(message, 401) { }
}

public class ForbiddenException : AppException
{
    public ForbiddenException(string message = "Forbidden") : base(message, 403) { }
}

public class ValidationException : AppException
{
    public List<string> ValidationErrors { get; }
    public ValidationException(List<string> errors)
        : base("Validation failed.", 422)
    {
        ValidationErrors = errors;
    }
}

public class ConflictException : AppException
{
    public ConflictException(string message) : base(message, 409) { }
}
