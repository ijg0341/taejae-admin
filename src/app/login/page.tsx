"use client"

import { useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

export default function LoginPage() {
  const router = useRouter()
  const [id, setId] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError("")

    // 임시 로그인 로직 (추후 실제 인증 로직으로 교체)
    if (id === "test" && password === "test") {
      // 로그인 성공
      setTimeout(() => {
        router.push("/dashboard")
      }, 1000)
    } else {
      setError("ID 또는 비밀번호가 올바르지 않습니다.")
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      <div className="absolute inset-0 bg-grid-slate-200/50 dark:bg-grid-slate-700/50 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)]" />
      
      <Card className="w-full max-w-md relative z-10 shadow-xl">
        <CardHeader className="space-y-4">
          <div className="flex justify-center">
            <Image
              src="/assets/emblem-full-color.png"
              alt="태재대학교 로고"
              width={120}
              height={120}
              className="object-contain"
            />
          </div>
          <div className="space-y-2 text-center">
            <CardTitle className="text-2xl font-bold">관리자 로그인</CardTitle>
            <CardDescription>
              태재대학교 관리자 시스템에 로그인하세요
            </CardDescription>
          </div>
        </CardHeader>
        
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="id">ID</Label>
              <Input
                id="id"
                type="text"
                placeholder="test"
                value={id}
                onChange={(e) => setId(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">비밀번호</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
              />
            </div>

            {error && (
              <div className="text-sm text-red-500 text-center">
                {error}
              </div>
            )}
          </CardContent>
          
          <CardFooter className="flex flex-col space-y-2">
            <Button 
              type="submit" 
              className="w-full"
              disabled={isLoading}
            >
              {isLoading ? "로그인 중..." : "로그인"}
            </Button>
            
            <Button 
              type="button"
              variant="link" 
              className="text-sm text-muted-foreground"
            >
              비밀번호를 잊으셨나요?
            </Button>
          </CardFooter>
        </form>
      </Card>

      <div className="absolute bottom-4 text-center text-sm text-muted-foreground">
        © 2024 태재대학교. All rights reserved.
      </div>
    </div>
  )
}