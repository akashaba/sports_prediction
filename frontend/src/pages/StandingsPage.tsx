import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Trophy, ArrowLeft, Medal, Target, TrendingUp, Info } from 'lucide-react';
import { standingsApi } from '../api/standingsApi';
import { leagueApi } from '../api/leagueApi';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

const StandingsPage: React.FC = () => {
  const { leagueId } = useParams<{ leagueId: string }>();
  const { user } = useAuth();

  const { data: league } = useQuery({
    queryKey: ['league', leagueId],
    queryFn: () => leagueApi.getLeagueById(Number(leagueId)),
    enabled: !!leagueId,
  });

  const { data: standings, isLoading } = useQuery({
    queryKey: ['standings', leagueId],
    queryFn: () => standingsApi.getLeagueStandings(Number(leagueId)),
    enabled: !!leagueId,
  });

  const getInitials = (username: string) => username.slice(0, 2).toUpperCase();

  const getRankIcon = (index: number) => {
    if (index === 0) return <span className="text-yellow-500">🏆</span>;
    if (index === 1) return <span className="text-gray-400">🥈</span>;
    if (index === 2) return <span className="text-amber-600">🥉</span>;
    return null;
  };

  return (
    <div className="min-h-screen bg-stadium">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
              <Trophy className="h-8 w-8 text-primary" />
              {league?.name} - Standings
            </h1>
            <p className="text-muted-foreground mt-1">League leaderboard and rankings</p>
          </div>
          <Link to={`/leagues/${leagueId}`}>
            <Button variant="secondary" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to League
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : (
          <>
            {/* Standings Table */}
            <Card className="bg-card/80 backdrop-blur-sm mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Medal className="h-5 w-5 text-primary" />
                  League Table
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="py-3 px-2 text-left text-sm font-medium text-muted-foreground">#</th>
                        <th className="py-3 px-2 text-left text-sm font-medium text-muted-foreground">Player</th>
                        <th className="py-3 px-2 text-center text-sm font-medium text-muted-foreground">Total</th>
                        <th className="py-3 px-2 text-center text-sm font-medium text-muted-foreground">Last MD</th>
                        <th className="py-3 px-2 text-center text-sm font-medium text-muted-foreground hidden sm:table-cell">
                          <span className="flex items-center justify-center gap-1">
                            <Target className="h-4 w-4" />
                            Scores
                          </span>
                        </th>
                        <th className="py-3 px-2 text-center text-sm font-medium text-muted-foreground hidden sm:table-cell">Outcomes</th>
                        <th className="py-3 px-2 text-center text-sm font-medium text-muted-foreground hidden md:table-cell">Played</th>
                      </tr>
                    </thead>
                    <tbody>
                      {standings && standings.length > 0 ? (
                        standings.map((standing, index) => {
                          const isCurrentUser = standing.user.username === user?.username;
                          return (
                            <tr 
                              key={standing.user.id} 
                              className={cn(
                                "border-b border-border/50 transition-colors",
                                isCurrentUser 
                                  ? "bg-primary/10 font-medium" 
                                  : index % 2 === 0 ? "bg-muted/20" : ""
                              )}
                            >
                              <td className="py-4 px-2">
                                <div className="flex items-center gap-1">
                                  <span className={cn(
                                    "font-bold",
                                    index < 3 && "text-primary"
                                  )}>
                                    {index + 1}
                                  </span>
                                  {getRankIcon(index)}
                                </div>
                              </td>
                              <td className="py-4 px-2">
                                <div className="flex items-center gap-3">
                                  <Avatar className="h-8 w-8">
                                    {standing.user.profilePhoto ? (
                                      <AvatarImage src={standing.user.profilePhoto} alt={standing.user.username} />
                                    ) : null}
                                    <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                      {getInitials(standing.user.username)}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <span className="text-foreground">{standing.user.username}</span>
                                    {isCurrentUser && (
                                      <span className="ml-2 text-xs text-muted-foreground">(You)</span>
                                    )}
                                  </div>
                                </div>
                              </td>
                              <td className="py-4 px-2 text-center">
                                <span className="font-bold text-lg text-foreground">{standing.totalPoints}</span>
                              </td>
                              <td className="py-4 px-2 text-center">
                                <span className={cn(
                                  "font-medium",
                                  standing.lastMatchdayPoints > 0 ? "text-primary" : "text-muted-foreground"
                                )}>
                                  {standing.lastMatchdayPoints > 0 ? `+${standing.lastMatchdayPoints}` : standing.lastMatchdayPoints}
                                </span>
                              </td>
                              <td className="py-4 px-2 text-center hidden sm:table-cell text-foreground">
                                {standing.correctScores}
                              </td>
                              <td className="py-4 px-2 text-center hidden sm:table-cell text-foreground">
                                {standing.correctOutcomes}
                              </td>
                              <td className="py-4 px-2 text-center hidden md:table-cell text-muted-foreground">
                                {standing.matchdaysPlayed}
                              </td>
                            </tr>
                          );
                        })
                      ) : (
                        <tr>
                          <td colSpan={7} className="py-12 text-center text-muted-foreground">
                            No members in this league yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Scoring Info */}
            <Card className="bg-card/80 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Info className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-3">Scoring System</h4>
                    <div className="grid gap-2 sm:grid-cols-3 mb-4">
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                        <span className="font-bold text-primary text-lg">5 pts</span>
                        <span className="text-sm text-muted-foreground">Exact score</span>
                      </div>
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                        <span className="font-bold text-amber-500 text-lg">3 pts</span>
                        <span className="text-sm text-muted-foreground">Correct outcome</span>
                      </div>
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                        <span className="font-bold text-muted-foreground text-lg">0 pts</span>
                        <span className="text-sm text-muted-foreground">Wrong prediction</span>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground flex items-center gap-1">
                      <TrendingUp className="h-4 w-4" />
                      Tiebreaker: Correct scores → Correct outcomes → Alphabetical
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </div>
  );
};

export default StandingsPage;
