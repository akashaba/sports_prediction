import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Trophy, Users, Hash, Clock, CheckCircle, ChevronRight, Calendar, AlertCircle, Edit, Eye, XCircle } from 'lucide-react';
import { leagueApi } from '../api/leagueApi';
import { matchdayApi } from '../api/matchdayApi';
import { predictionApi } from '../api/predictionApi';
import Navbar from '../components/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

const LeagueDetailPage: React.FC = () => {
  const { leagueId } = useParams<{ leagueId: string }>();

  const { data: league, isLoading: leagueLoading } = useQuery({
    queryKey: ['league', leagueId],
    queryFn: () => leagueApi.getLeagueById(Number(leagueId)),
    enabled: !!leagueId,
  });

  const { data: matchdays, isLoading: matchdaysLoading } = useQuery({
    queryKey: ['matchdays', league?.division?.id],
    queryFn: () => matchdayApi.getMatchdaysByDivision(league!.division.id),
    enabled: !!league,
  });

  // Fetch prediction status for all matchdays
  const { data: predictionStatus } = useQuery({
    queryKey: ['predictionStatus', leagueId, matchdays?.map(m => m.id)],
    queryFn: () => predictionApi.getPredictionStatusForMatchdays(
      Number(leagueId),
      matchdays!.map(m => m.id)
    ),
    enabled: !!leagueId && !!matchdays && matchdays.length > 0,
  });

  if (leagueLoading) {
    return (
      <div className="min-h-screen bg-stadium flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }
  
  if (!league) {
    return (
      <div className="min-h-screen bg-stadium">
        <Navbar />
        <div className="container mx-auto px-4 py-8">
          <Card className="bg-card/80 backdrop-blur-sm">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <AlertCircle className="h-16 w-16 text-destructive mb-4" />
              <h3 className="text-xl font-semibold text-foreground">League Not Found</h3>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'UPCOMING':
        return <Badge variant="warning">Upcoming</Badge>;
      case 'IN_PROGRESS':
        return <Badge className="bg-blue-500">In Progress</Badge>;
      case 'COMPLETED':
        return <Badge variant="success">Completed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-stadium">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        {/* League Info Card */}
        <Card className="bg-card/80 backdrop-blur-sm border-t-4 border-t-primary mb-8">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <CardTitle className="text-2xl flex items-center gap-3">
                  <Trophy className="h-7 w-7 text-primary" />
                  {league.name}
                </CardTitle>
                <CardDescription className="flex flex-wrap items-center gap-4 mt-2">
                  <span className="flex items-center gap-1">
                    <Hash className="h-4 w-4" />
                    {league.code}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {league.members.length} members
                  </span>
                  <span className="flex items-center gap-1">
                    Created by {league.createdBy.username}
                  </span>
                </CardDescription>
              </div>
              <Link to={`/leagues/${leagueId}/standings`}>
                <Button className="gap-2">
                  <Trophy className="h-4 w-4" />
                  View Standings
                </Button>
              </Link>
            </div>
          </CardHeader>
        </Card>

        {/* Matchdays Section */}
        <div className="mb-6">
          <h2 className="text-xl font-bold text-foreground flex items-center gap-2 mb-4">
            <Calendar className="h-5 w-5 text-primary" />
            Matchdays
          </h2>
        </div>

        {matchdaysLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : matchdays && matchdays.length > 0 ? (
          <div className="grid gap-4">
            {matchdays.map((matchday) => {
              const effectiveStatus = matchday.computedStatus || matchday.status;
              const isPredictionsOpen = matchday.predictionsOpen !== undefined 
                ? matchday.predictionsOpen 
                : new Date() < new Date(matchday.endDate || matchday.startDate);
              const hasPredicted = predictionStatus?.[matchday.id] || false;
              
              // Determine button text and variant based on state
              let buttonText = 'Make Predictions';
              let buttonVariant: 'default' | 'secondary' | 'warning' = 'default';
              let ButtonIcon = ChevronRight;
              
              if (isPredictionsOpen) {
                if (hasPredicted) {
                  buttonText = 'Edit Predictions';
                  buttonVariant = 'warning';
                  ButtonIcon = Edit;
                } else {
                  buttonText = 'Make Predictions';
                  buttonVariant = 'default';
                  ButtonIcon = ChevronRight;
                }
              } else {
                buttonText = 'View Predictions';
                buttonVariant = 'secondary';
                ButtonIcon = Eye;
              }
              
              return (
                <Card 
                  key={matchday.id} 
                  className={cn(
                    "bg-card/80 backdrop-blur-sm hover:shadow-lg transition-all",
                    isPredictionsOpen && "border-l-4 border-l-primary"
                  )}
                >
                  <CardContent className="p-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                      <div className="space-y-2">
                        <h3 className="text-lg font-semibold text-foreground">{matchday.name}</h3>
                        <div className="flex flex-wrap items-center gap-3">
                          {getStatusBadge(effectiveStatus)}
                          {isPredictionsOpen ? (
                            <span className="flex items-center gap-1 text-sm text-primary">
                              <CheckCircle className="h-4 w-4" />
                              Predictions Open
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-sm text-muted-foreground">
                              <XCircle className="h-4 w-4" />
                              Predictions Closed
                            </span>
                          )}
                          {/* Prediction status indicator */}
                          {hasPredicted ? (
                            <Badge variant="success" className="gap-1">
                              <CheckCircle className="h-3 w-3" />
                              Predicted
                            </Badge>
                          ) : (
                            <Badge variant="destructive" className="gap-1">
                              <XCircle className="h-3 w-3" />
                              Not Predicted
                            </Badge>
                          )}
                        </div>
                        <p className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock className="h-4 w-4" />
                          Deadline: {new Date(matchday.endDate || matchday.startDate).toLocaleString()}
                        </p>
                      </div>
                      <Link to={`/leagues/${leagueId}/matchdays/${matchday.id}`}>
                        <Button 
                          variant={buttonVariant}
                          className="gap-2"
                        >
                          {buttonText}
                          <ButtonIcon className="h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card className="bg-card/80 backdrop-blur-sm">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Calendar className="h-16 w-16 text-muted-foreground/50 mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">No Matchdays Yet</h3>
              <p className="text-muted-foreground text-center">
                No matchdays available yet. Check back soon!
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default LeagueDetailPage;
