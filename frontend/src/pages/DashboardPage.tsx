import React from 'react';
import { Link } from 'react-router-dom';
import { Trophy, Users, Target, Shield, ChevronRight, Zap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const DashboardPage: React.FC = () => {
  const { user, isAdmin } = useAuth();

  return (
    <div className="min-h-screen bg-stadium">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Welcome back, <span className="text-primary">{user?.username}</span>!
          </h1>
          <p className="text-muted-foreground">
            Ready to make your predictions and climb the leaderboard?
          </p>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-8">
          <Card className="bg-card/80 backdrop-blur-sm border-t-4 border-t-primary hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Users className="h-6 w-6 text-primary" />
                </div>
                <CardTitle>My Leagues</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="mb-4">
                View your leagues, check standings, and make predictions.
              </CardDescription>
              <Link to="/leagues">
                <Button className="w-full gap-2">
                  View Leagues
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="bg-card/80 backdrop-blur-sm border-t-4 border-t-amber-500 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-500/10 rounded-lg">
                  <Target className="h-6 w-6 text-amber-500" />
                </div>
                <CardTitle>Predictions</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="mb-4">
                Submit your match predictions before kickoff.
              </CardDescription>
              <Link to="/leagues">
                <Button variant="warning" className="w-full gap-2">
                  Make Predictions
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="bg-card/80 backdrop-blur-sm border-t-4 border-t-blue-500 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500/10 rounded-lg">
                  <Trophy className="h-6 w-6 text-blue-500" />
                </div>
                <CardTitle>Standings</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="mb-4">
                Check your ranking and compete for the top spot.
              </CardDescription>
              <Link to="/leagues">
                <Button variant="secondary" className="w-full gap-2">
                  View Standings
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* How to Play */}
        <Card className="bg-card/80 backdrop-blur-sm mb-8">
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Zap className="h-6 w-6 text-primary" />
              </div>
              <div>
                <CardTitle>How to Play</CardTitle>
                <CardDescription>Learn how to compete and earn points</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
              <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                  1
                </div>
                <div>
                  <h4 className="font-medium text-foreground">Join a League</h4>
                  <p className="text-sm text-muted-foreground">Create or join using a 6-character code</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                  2
                </div>
                <div>
                  <h4 className="font-medium text-foreground">Wait for Fixtures</h4>
                  <p className="text-sm text-muted-foreground">Admin creates matchdays with fixtures</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                  3
                </div>
                <div>
                  <h4 className="font-medium text-foreground">Make Predictions</h4>
                  <p className="text-sm text-muted-foreground">Submit before matchday starts</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                  4
                </div>
                <div>
                  <h4 className="font-medium text-foreground">Earn Points</h4>
                  <p className="text-sm text-muted-foreground">
                    <span className="text-primary font-medium">5 pts</span> exact score, <span className="text-amber-500 font-medium">3 pts</span> correct outcome
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-lg bg-muted/50">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                  5
                </div>
                <div>
                  <h4 className="font-medium text-foreground">Compete</h4>
                  <p className="text-sm text-muted-foreground">Climb the standings leaderboard</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Admin Panel */}
        {isAdmin && (
          <Card className="bg-card/80 backdrop-blur-sm border-t-4 border-t-purple-500">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-500/10 rounded-lg">
                  <Shield className="h-6 w-6 text-purple-500" />
                </div>
                <div>
                  <CardTitle>Admin Panel</CardTitle>
                  <CardDescription>Manage teams, divisions, and matchdays</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4 mb-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <div className="w-2 h-2 rounded-full bg-primary"></div>
                  Create matchdays
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <div className="w-2 h-2 rounded-full bg-primary"></div>
                  Add fixtures
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <div className="w-2 h-2 rounded-full bg-primary"></div>
                  Update results
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <div className="w-2 h-2 rounded-full bg-primary"></div>
                  Manage teams
                </div>
              </div>
              <Link to="/admin">
                <Button variant="success" className="gap-2">
                  <Shield className="h-4 w-4" />
                  Go to Admin Panel
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
