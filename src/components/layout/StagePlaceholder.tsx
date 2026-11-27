import { Link } from 'react-router-dom'
import { ArrowLeft, Construction } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface StagePlaceholderProps {
  stage: string
  title: string
  description: string
}

export function StagePlaceholder({ stage, title, description }: StagePlaceholderProps) {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <Card className="p-2">
        <CardHeader className="space-y-3">
          <div className="flex items-center gap-2">
            <Badge variant="inclusive">{stage}</Badge>
          </div>
          <CardTitle className="flex items-center gap-3 text-2xl">
            <Construction className="h-6 w-6 text-cyan-300" aria-hidden="true" />
            {title}
          </CardTitle>
          <CardDescription className="text-base">{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <Link to="/">
            <Button variant="secondary">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Voltar para a Home
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  )
}
