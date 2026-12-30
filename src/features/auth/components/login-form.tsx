import { cn } from "#/shared/lib/utils";
import { Button } from "#/shared/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "#/shared/components/ui/field";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#/shared/components/ui/card";
import { useLoginForm } from "../hooks/use-login-form";
import { Controller } from "react-hook-form";
import { InputGroup, InputGroupAddon, InputGroupInput } from "#/shared/components/ui/input-group";
import { EyeIcon, EyeOffIcon, KeyRoundIcon, MailIcon } from "lucide-react";



export function LoginForm() {

    const { isPending, loginForm, onSubmit, showPassword, togglePasswordVisibility } = useLoginForm();

    return (
        <div className={cn("flex flex-col gap-6")}>
            <Card>
                <CardHeader className="text-center">
                    <CardTitle className="text-xl">
                        Entra a Workplace
                    </CardTitle>
                    <CardDescription>
                        Usa tu cuenta de administrador.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form method="post" onSubmit={onSubmit} noValidate>
                        <FieldGroup>
                            <Controller
                                name="email"
                                control={loginForm.control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel htmlFor="email">Correo electrónico</FieldLabel>
                                        <InputGroup>
                                            <InputGroupAddon>
                                                <MailIcon className="size-4" aria-hidden />
                                            </InputGroupAddon>

                                            <InputGroupInput
                                                {...field}
                                                aria-invalid={fieldState.invalid}
                                                autoComplete="username"
                                                id="email"
                                                type="email"
                                                placeholder="tu@correo.com"
                                                required

                                            />
                                        </InputGroup>
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} />
                                        )}
                                    </Field>
                                )}
                            />

                            <Controller
                                name="password"
                                control={loginForm.control}
                                render={({ field, fieldState }) => (
                                    <Field data-invalid={fieldState.invalid}>
                                        <FieldLabel htmlFor="password">Contraseña</FieldLabel>
                                        <InputGroup>
                                            <InputGroupAddon>
                                                <KeyRoundIcon className="size-4" aria-hidden />
                                            </InputGroupAddon>

                                            <InputGroupInput
                                                {...field}
                                                aria-invalid={fieldState.invalid}
                                                autoComplete="current-password"
                                                placeholder="Tu contraseña"
                                                required
                                                id="password"
                                                type={showPassword ? "text" : "password"}
                                            />
                                            <InputGroupAddon align="inline-end">
                                                <button className="mr-2 rounded outline-none focus-visible:ring-2 focus-visible:ring-ring" type="button" onClick={togglePasswordVisibility} aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}>
                                                    {showPassword ? <EyeOffIcon className="size-4" /> : <EyeIcon className="size-4" />}
                                                </button>
                                            </InputGroupAddon>
                                        </InputGroup>
                                        {fieldState.invalid && (
                                            <FieldError errors={[fieldState.error]} />
                                        )}
                                    </Field>

                                )}
                            />
                            <Button type="submit" disabled={isPending}>
                                {isPending ? "Iniciando sesión..." : "Iniciar sesión"}
                            </Button>
                        </FieldGroup>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
