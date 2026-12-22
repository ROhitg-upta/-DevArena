import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export function RoleGuard({ allowedRoles = [], fallback = null, children }) {
  const { user } = useAuth();

  const hasAccess =
    user && (user.role === 'admin' || allowedRoles.includes(user.role));

  if (!hasAccess) {
    if (fallback !== null) {
      return fallback;
    }

    return (
      <div className="mx-auto max-w-md px-4 py-16">
        <Card className="text-center">
          <CardHeader className="items-center space-y-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
              <ShieldAlert className="h-5 w-5" />
            </span>
            <CardTitle>Access restricted</CardTitle>
            <CardDescription>
              Your account role does not have permission to view this section.
            </CardDescription>
            <div className="pt-2">
              <Button variant="outline" asChild>
                <Link to="/">Back to Home</Link>
              </Button>
            </div>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return children;
}
