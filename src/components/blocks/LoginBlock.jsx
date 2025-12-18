import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { LoginFetch } from "@/helpers/api"
import React, { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"


export function LoginForm({
  className,
  ...props
}) {
  const navi = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      navi("/home");
    }
  }, []);


  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  async function HandleSubmit(e) {
  e.preventDefault();
  console.log({
      roll_no: username,
      password: password,
    });
  const response = await LoginFetch("auth/login/", "POST",{
    body: JSON.stringify({
      roll_no: username,
      password: password,
    })
  },)


  const data = await response.json();

  console.log(data.token);
  localStorage.setItem("token", data.token);
  localStorage.setItem("role", data.role);
  console.log(response.status);
  if (response.status === 200) {
      navi("/home");
  }
}

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form className="p-6 md:p-8">
            <FieldGroup>
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-bold">Welcome back</h1>
                <p className="text-muted-foreground text-balance">
                  Login to your LMS account
                </p>
              </div>
              <Field>
                <FieldLabel htmlFor="username">Roll Number</FieldLabel>
                <Input
                  id="username"
                  type="username"
                  placeholder="31 or 21"
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                </div>
                <Input id="password" type="password" onChange={(e) => setPassword(e.target.value)} required />
              </Field>
              <Field>
                <Button onClick={
                  HandleSubmit
                } type="submit">Login</Button>
              </Field>
            </FieldGroup>
          </form>
          <div className="bg-muted relative hidden md:block">
            <img
              src="https://imgs.search.brave.com/Tx_0D9K6nIutImxcxofuGGcsr2EajZPBcgcfxK7T8yQ/rs:fit:500:0:1:0/g:ce/aHR0cHM6Ly9tZWRp/YS5pc3RvY2twaG90/by5jb20vaWQvNjc4/ODUyODk4L3Bob3Rv/L2xtcy1hY3Jvbnlt/LW9uLWNvbG9yZnVs/LXdvb2Rlbi1jdWJl/cy5qcGc_cz02MTJ4/NjEyJnc9MCZrPTIw/JmM9VmFaRlhqQkVI/MzNVdkJiUmVCMExx/LWo0ODI1NXRIVmVP/VHJBVl9lT0VvND0"
              alt="Image"
              className="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"
            />
          </div>
        </CardContent>
      </Card>
      <FieldDescription className="px-6 text-center">
        By clicking continue, you agree to our <a href="#">Terms of Service</a>{" "}
        and <a href="#">Privacy Policy</a>.
      </FieldDescription>
    </div>
  )
}
