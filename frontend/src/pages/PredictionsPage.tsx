import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Clock, CheckCircle, AlertTriangle, Save, Target, Trophy, Info, Lock, Eye, Edit } from 'lucide-react';
import { fixtureApi } from '../api/fixtureApi';
import { predictionApi } from '../api/predictionApi';
import { matchdayApi } from '../api/matchdayApi';
import { Fixture } from '../types/fixture.types';
import Navbar from '../components/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface PredictionInput {
  fixtureId: number;
  predictedHomeScore: number;
  predictedAwayScore: number;
}

const PredictionsPage: React.FC = () => {
  const { leagueId, matchdayId } = useParams<{ leagueId: string; matchdayId: string }>();
  const queryClient = useQueryClient();
  const [predictions, setPredictions] = useState<{ [key: number]: { home: number; away: number } }>({});
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const { data: matchday, isLoading: matchdayLoading } = useQuery({
    queryKey: ['matchday', matchdayId],
    queryFn: () => matchdayApi.getMatchdayById(Number(matchdayId)),
    enabled: !!matchdayId,
  });

  const { data: fixtures, isLoading: fixturesLoading } = useQuery({
    queryKey: ['fixtures', matchdayId],
    queryFn: () => fixtureApi.getFixturesByMatchday(Number(matchdayId)),
    enabled: !!matchdayId,
  });

  const { data: existingPredictions } = useQuery({
    queryKey: ['predictions', leagueId, matchdayId],
    queryFn: () => predictionApi.getPredictionsByMatchday(Number(leagueId), Number(matchdayId)),
    enabled: !!leagueId && !!matchdayId,
  });

  // Initialize predictions from existing data
  React.useEffect(() => {
    if (existingPredictions !== undefined) {
      if (existingPredictions.length > 0) {
        const predMap: { [key: number]: { home: number; away: number } } = {};
        existingPredictions.forEach((pred: any) => {
          predMap[pred.fixtureId] = {
            home: pred.predictedHomeScore,
            away: pred.predictedAwayScore,
          };
        });
        setPredictions(predMap);
      } else {
        // Reset predictions if user has no predictions
        setPredictions({});
      }
    }
  }, [existingPredictions]);

  const submitPredictionMutation = useMutation({
    mutationFn: (input: PredictionInput) => 
      predictionApi.submitPrediction(Number(leagueId), input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['predictions'] });
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Failed to submit prediction');
      setTimeout(() => setError(null), 5000);
    },
  });

  const handlePredictionChange = (fixtureId: number, team: 'home' | 'away', value: string) => {
    const score = parseInt(value) || 0;
    setPredictions(prev => ({
      ...prev,
      [fixtureId]: {
        ...prev[fixtureId],
        [team]: score,
      },
    }));
  };

  const handleSubmitPrediction = async (fixtureId: number) => {
    const pred = predictions[fixtureId];
    if (pred === undefined || pred.home === undefined || pred.away === undefined) {
      setError('Please enter both scores');
      setTimeout(() => setError(null), 3000);
      return;
    }

    try {
      await submitPredictionMutation.mutateAsync({
        fixtureId,
        predictedHomeScore: pred.home,
        predictedAwayScore: pred.away,
      });
      setSuccess('Prediction saved!');
      setTimeout(() => setSuccess(null), 2000);
    } catch (e) {
      // Error handled in mutation
    }
  };

  const handleSubmitAll = async () => {
    if (!fixtures) return;
    
    const incompleteFixtures = fixtures.filter((f: Fixture) => {
      const pred = predictions[f.id];
      return !pred || pred.home === undefined || pred.away === undefined;
    });

    if (incompleteFixtures.length > 0) {
      setError(`Please enter predictions for all ${incompleteFixtures.length} remaining fixtures`);
      setTimeout(() => setError(null), 5000);
      return;
    }

    try {
      for (const fixture of fixtures) {
        const pred = predictions[fixture.id];
        if (pred) {
          await submitPredictionMutation.mutateAsync({
            fixtureId: fixture.id,
            predictedHomeScore: pred.home,
            predictedAwayScore: pred.away,
          });
        }
      }
      setSuccess('All predictions saved!');
      setTimeout(() => setSuccess(null), 3000);
    } catch (e) {
      // Error handled in mutation
    }
  };

  // Use the backend-computed predictionsOpen flag, with fallback to date calculation
  const isPredictionsClosed = (() => {
    if (!matchday) return true;
    // Use backend computed value if available
    if (matchday.predictionsOpen !== undefined) {
      return !matchday.predictionsOpen;
    }
    // Fallback to frontend calculation
    const now = new Date();
    const deadline = matchday.endDate ? new Date(matchday.endDate) : new Date(matchday.startDate);
    return now > deadline;
  })();

  if (matchdayLoading || fixturesLoading) {
    return (
      <div className="min-h-screen bg-stadium flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stadium">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-foreground flex items-center gap-3">
              {isPredictionsClosed ? (
                <Eye className="h-7 w-7 text-muted-foreground" />
              ) : existingPredictions && existingPredictions.length > 0 ? (
                <Edit className="h-7 w-7 text-primary" />
              ) : (
                <Target className="h-7 w-7 text-primary" />
              )}
              {matchday?.name || 'Matchday'} - {
                isPredictionsClosed 
                  ? 'View Predictions' 
                  : existingPredictions && existingPredictions.length > 0 
                    ? 'Edit Predictions'
                    : 'Make Predictions'
              }
            </h1>
          </div>
          <Link to={`/leagues/${leagueId}`}>
            <Button variant="secondary" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to League
            </Button>
          </Link>
        </div>

        {/* Status Messages */}
        {error && (
          <div className="mb-4 p-4 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 p-4 bg-primary/10 border border-primary/20 rounded-lg text-primary flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            {success}
          </div>
        )}

        {/* Prediction Status Banner */}
        {isPredictionsClosed ? (
          <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-600 dark:text-amber-400 flex items-center gap-2">
            <Clock className="h-5 w-5" />
            <span>
              <strong>Predictions are closed.</strong> The deadline was {matchday?.endDate ? new Date(matchday.endDate).toLocaleString() : new Date(matchday?.startDate || '').toLocaleString()}.
            </span>
          </div>
        ) : matchday && (
          <div className="mb-6 p-4 bg-primary/10 border border-primary/20 rounded-lg text-primary flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            <span>
              <strong>Predictions are open</strong> until {matchday.endDate ? new Date(matchday.endDate).toLocaleString() : new Date(matchday.startDate).toLocaleString()}
            </span>
          </div>
        )}

        {/* Points Summary for this matchday */}
        {existingPredictions && existingPredictions.length > 0 && fixtures && fixtures.some((f: Fixture) => f.status === 'COMPLETED') && (
          <Card className="bg-card/80 backdrop-blur-sm mb-6 border-t-4 border-t-primary">
            <CardContent className="p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Trophy className="h-8 w-8 text-primary" />
                  <div>
                    <h3 className="font-bold text-foreground">Matchday Points</h3>
                    <p className="text-sm text-muted-foreground">
                      {fixtures.filter((f: Fixture) => f.status === 'COMPLETED').length} of {fixtures.length} fixtures completed
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-primary">
                    {existingPredictions.reduce((sum: number, p: any) => sum + (p.points || 0), 0)} pts
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {existingPredictions.filter((p: any) => p.points >= 5).length} exact, {existingPredictions.filter((p: any) => p.points === 3).length} correct outcome
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Fixtures Card */}
        <Card className="bg-card/80 backdrop-blur-sm mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-primary" />
              {isPredictionsClosed ? 'Your Predictions' : 'Make Your Predictions'}
              {isPredictionsClosed && <Lock className="h-4 w-4 text-muted-foreground" />}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {fixtures && fixtures.length > 0 ? (
              <div className="space-y-4">
                {fixtures.map((fixture: Fixture) => {
                  const userPrediction = existingPredictions?.find((p: any) => p.fixtureId === fixture.id);
                  const hasPredicted = !!userPrediction;
                  const isCompleted = fixture.status === 'COMPLETED';
                  const points = userPrediction?.points ?? 0;
                  
                  return (
                    <div 
                      key={fixture.id} 
                      className={cn(
                        "p-4 rounded-lg transition-all",
                        isCompleted 
                          ? "bg-primary/5 border-2 border-primary/30" 
                          : isPredictionsClosed
                            ? "bg-muted/30 border border-border"
                            : "bg-muted/50 border border-border"
                      )}
                    >
                      {/* Fixture Row */}
                      <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                        <span className="font-semibold text-foreground text-right min-w-[140px] text-sm sm:text-base">
                          {fixture.homeTeam.name}
                        </span>
                        <div className="flex items-center gap-2">
                          <Input
                            type="number"
                            min={0}
                            max={99}
                            className={cn(
                              "w-16 text-center font-bold",
                              isPredictionsClosed && "bg-muted cursor-not-allowed"
                            )}
                            placeholder="0"
                            value={predictions[fixture.id]?.home ?? ''}
                            onChange={(e) => handlePredictionChange(fixture.id, 'home', e.target.value)}
                            disabled={isPredictionsClosed || isCompleted}
                          />
                          <span className="font-bold text-muted-foreground">-</span>
                          <Input
                            type="number"
                            min={0}
                            max={99}
                            className={cn(
                              "w-16 text-center font-bold",
                              isPredictionsClosed && "bg-muted cursor-not-allowed"
                            )}
                            placeholder="0"
                            value={predictions[fixture.id]?.away ?? ''}
                            onChange={(e) => handlePredictionChange(fixture.id, 'away', e.target.value)}
                            disabled={isPredictionsClosed || isCompleted}
                          />
                        </div>
                        <span className="font-semibold text-foreground text-left min-w-[140px] text-sm sm:text-base">
                          {fixture.awayTeam.name}
                        </span>
                        {!isPredictionsClosed && !isCompleted && (
                          <Button
                            size="sm"
                            onClick={() => handleSubmitPrediction(fixture.id)}
                            disabled={submitPredictionMutation.isPending}
                            className="gap-1"
                          >
                            <Save className="h-4 w-4" />
                            Save
                          </Button>
                        )}
                      </div>
                      
                      {/* Results and Points Row - shown when fixture is completed */}
                      {isCompleted && (
                        <div className="flex flex-wrap items-center justify-center gap-3 mt-3 pt-3 border-t border-border">
                          <Badge variant="success" className="text-sm">
                            Final: {fixture.homeScore} - {fixture.awayScore}
                          </Badge>
                          {hasPredicted && (
                            <>
                              <Badge variant="secondary" className="text-sm">
                                Your Prediction: {userPrediction.predictedHomeScore} - {userPrediction.predictedAwayScore}
                              </Badge>
                              <Badge 
                                variant={points >= 5 ? 'success' : points >= 3 ? 'warning' : 'destructive'}
                                className="text-sm font-bold"
                              >
                                +{points} pts
                              </Badge>
                            </>
                          )}
                          {!hasPredicted && (
                            <Badge variant="destructive" className="text-sm">
                              No prediction made
                            </Badge>
                          )}
                        </div>
                      )}
                      
                      {/* Status indicator for closed but not completed fixtures */}
                      {isPredictionsClosed && !isCompleted && (
                        <div className="flex items-center justify-center gap-2 mt-3 pt-3 border-t border-border">
                          {hasPredicted ? (
                            <Badge variant="secondary" className="text-sm">
                              Your Prediction: {userPrediction.predictedHomeScore} - {userPrediction.predictedAwayScore}
                            </Badge>
                          ) : (
                            <Badge variant="destructive" className="text-sm">
                              No prediction made
                            </Badge>
                          )}
                          <Badge variant="warning" className="text-sm">
                            <Clock className="h-3 w-3 mr-1" />
                            Awaiting Result
                          </Badge>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No fixtures available for this matchday.
              </div>
            )}

            {!isPredictionsClosed && fixtures && fixtures.length > 0 && (
              <div className="mt-6 text-center">
                <Button
                  size="lg"
                  onClick={handleSubmitAll}
                  disabled={submitPredictionMutation.isPending}
                  className="gap-2"
                >
                  <Save className="h-5 w-5" />
                  {submitPredictionMutation.isPending ? 'Saving...' : 'Submit All Predictions'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Scoring Rules */}
        <Card className="bg-card/80 backdrop-blur-sm">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Info className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-3">Scoring Rules</h4>
                <div className="grid gap-2 sm:grid-cols-3">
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
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PredictionsPage;
