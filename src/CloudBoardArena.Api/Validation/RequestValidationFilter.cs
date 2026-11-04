namespace CloudBoardArena.Api.Validation;

public sealed class RequestValidationFilter
    : IAsyncActionFilter
{
    public async Task OnActionExecutionAsync(
        ActionExecutingContext context,
        ActionExecutionDelegate next)
    {
        var errors =
            new Dictionary<string, List<string>>(
                StringComparer.OrdinalIgnoreCase);


        foreach (var argument in context.ActionArguments.Values)
        {
            if (argument is null)
            {
                continue;
            }


            var argumentType =
                argument.GetType();

            var validatorType =
                typeof(IValidator<>)
                    .MakeGenericType(argumentType);


            var validator =
                context.HttpContext.RequestServices
                    .GetService(validatorType)
                    as IValidator;


            if (validator is null)
            {
                continue;
            }


            var validationContext =
                new ValidationContext<object>(argument);


            var result =
                await validator.ValidateAsync(
                    validationContext,
                    context.HttpContext.RequestAborted);


            foreach (var failure in result.Errors)
            {
                if (!errors.TryGetValue(
                        failure.PropertyName,
                        out var messages))
                {
                    messages = new List<string>();

                    errors[failure.PropertyName] =
                        messages;
                }


                messages.Add(
                    failure.ErrorMessage);
            }
        }


        if (errors.Count > 0)
        {
            var errorsByField =
                errors.ToDictionary(
                    entry => entry.Key,
                    entry => entry.Value.ToArray());


            context.Result =
                ApiProblemFactory.ValidationResponse(
                    context.HttpContext,
                    errorsByField);

            return;
        }


        await next();
    }
}
