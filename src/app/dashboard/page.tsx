"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Users, 
  FileText, 
  MessageSquare,
  Eye,
  Clock,
  AlertCircle,
  CheckCircle,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react"

const statsCards = [
  {
    title: "총 방문자",
    value: "12,345",
    change: "+12.5%",
    trend: "up",
    icon: Users,
    description: "지난 30일 기준"
  },
  {
    title: "페이지 뷰",
    value: "45,678",
    change: "+8.2%",
    trend: "up",
    icon: Eye,
    description: "지난 30일 기준"
  },
  {
    title: "신규 문의",
    value: "234",
    change: "-2.4%",
    trend: "down",
    icon: MessageSquare,
    description: "미처리 문의 12건"
  },
  {
    title: "콘텐츠 수",
    value: "1,234",
    change: "+15",
    trend: "up",
    icon: FileText,
    description: "활성 콘텐츠"
  }
]

const recentInquiries = [
  {
    id: 1,
    title: "입학 관련 문의",
    category: "입학",
    status: "pending",
    time: "10분 전",
    user: "김민수"
  },
  {
    id: 2,
    title: "학사 일정 문의",
    category: "학사",
    status: "processing",
    time: "30분 전",
    user: "이영희"
  },
  {
    id: 3,
    title: "장학금 신청 방법",
    category: "장학",
    status: "completed",
    time: "1시간 전",
    user: "박철수"
  },
  {
    id: 4,
    title: "기숙사 입사 신청",
    category: "시설",
    status: "pending",
    time: "2시간 전",
    user: "최지현"
  },
  {
    id: 5,
    title: "졸업 요건 확인",
    category: "학사",
    status: "completed",
    time: "3시간 전",
    user: "정대한"
  }
]


const statusBadgeVariant = (status: string) => {
  switch (status) {
    case "pending":
      return "secondary"
    case "processing":
      return "default"
    case "completed":
      return "outline"
    default:
      return "outline"
  }
}

const statusIcon = (status: string) => {
  switch (status) {
    case "pending":
      return <AlertCircle className="h-3 w-3" />
    case "processing":
      return <Clock className="h-3 w-3" />
    case "completed":
      return <CheckCircle className="h-3 w-3" />
    default:
      return null
  }
}

const statusText = (status: string) => {
  switch (status) {
    case "pending":
      return "대기중"
    case "processing":
      return "처리중"
    case "completed":
      return "완료"
    default:
      return status
  }
}

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">대시보드</h1>
        <p className="text-muted-foreground">
          태재대학교 관리자 시스템 현황을 한눈에 확인하세요
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {stat.title}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="flex items-center pt-1">
                <span className={`flex items-center text-xs ${
                  stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {stat.trend === 'up' ? (
                    <ArrowUpRight className="h-3 w-3 mr-1" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3 mr-1" />
                  )}
                  {stat.change}
                </span>
                <span className="text-xs text-muted-foreground ml-2">
                  {stat.description}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Content Grid */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>최근 문의사항</CardTitle>
              <CardDescription>
                처리가 필요한 문의사항입니다
              </CardDescription>
            </div>
            <Button variant="outline" size="sm">
              전체 보기
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentInquiries.map((inquiry) => (
              <div key={inquiry.id} className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div>
                    <p className="text-sm font-medium">{inquiry.title}</p>
                    <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                      <span>{inquiry.user}</span>
                      <span>•</span>
                      <span>{inquiry.category}</span>
                      <span>•</span>
                      <span>{inquiry.time}</span>
                    </div>
                  </div>
                </div>
                <Badge variant={statusBadgeVariant(inquiry.status)} className="flex items-center gap-1">
                  {statusIcon(inquiry.status)}
                  {statusText(inquiry.status)}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}