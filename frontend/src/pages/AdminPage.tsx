import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Shield, Calendar, Target, Trophy, Save, CheckCircle, AlertTriangle, Plus, Trash2, Layers, Users } from 'lucide-react';
import { adminApi, CreateMatchdayRequest, CreateFixtureRequest, UpdateResultRequest, CreateDivisionRequest, CreateTeamRequest } from '../api/adminApi';
import { matchdayApi } from '../api/matchdayApi';
import { fixtureApi } from '../api/fixtureApi';
import { Division, Team, Sport } from '../types/league.types';
import { Matchday } from '../types/matchday.types';
import { Fixture } from '../types/fixture.types';
import Navbar from '../components/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

type AdminTab = 'divisions' | 'teams' | 'matchdays' | 'fixtures' | 'results';

const AdminPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState<AdminTab>('divisions');
  const [selectedDivisionId, setSelectedDivisionId] = useState<number | null>(null);
  const [selectedMatchdayId, setSelectedMatchdayId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Division form state
  const [divisionForm, setDivisionForm] = useState({
    name: '',
    code: '',
    sportId: 0,
  });

  // Team form state
  const [teamForm, setTeamForm] = useState({
    name: '',
    code: '',
  });

  // Matchday form state
  const [matchdayForm, setMatchdayForm] = useState({
    name: '',
    number: 1,
    startDate: '',
    endDate: '',
  });

  // Fixture form state
  const [fixtureForm, setFixtureForm] = useState({
    homeTeamId: 0,
    awayTeamId: 0,
  });

  // Result form state
  const [resultForm, setResultForm] = useState<{ [key: number]: { homeScore: number; awayScore: number } }>({});

  // Queries
  const { data: sports } = useQuery({
    queryKey: ['sports'],
    queryFn: adminApi.getAllSports,
  });

  const { data: divisions } = useQuery({
    queryKey: ['divisions'],
    queryFn: adminApi.getAllDivisions,
  });

  const { data: teams } = useQuery({
    queryKey: ['teams', selectedDivisionId],
    queryFn: () => adminApi.getTeamsByDivision(selectedDivisionId!),
    enabled: !!selectedDivisionId,
  });

  const { data: matchdays } = useQuery({
    queryKey: ['matchdays', selectedDivisionId],
    queryFn: () => matchdayApi.getMatchdaysByDivision(selectedDivisionId!),
    enabled: !!selectedDivisionId,
  });

  const { data: fixtures } = useQuery({
    queryKey: ['fixtures', selectedMatchdayId],
    queryFn: () => fixtureApi.getFixturesByMatchday(selectedMatchdayId!),
    enabled: !!selectedMatchdayId,
  });

  // Division Mutations
  const createDivisionMutation = useMutation({
    mutationFn: adminApi.createDivision,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['divisions'] });
      setSuccess('Division created successfully!');
      setDivisionForm({ name: '', code: '', sportId: 0 });
      setTimeout(() => setSuccess(null), 3000);
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Failed to create division');
      setTimeout(() => setError(null), 5000);
    },
  });

  const deleteDivisionMutation = useMutation({
    mutationFn: adminApi.deleteDivision,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['divisions'] });
      setSuccess('Division deleted successfully!');
      setSelectedDivisionId(null);
      setTimeout(() => setSuccess(null), 3000);
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Failed to delete division');
      setTimeout(() => setError(null), 5000);
    },
  });

  // Team Mutations
  const createTeamMutation = useMutation({
    mutationFn: adminApi.createTeam,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      setSuccess('Team created successfully!');
      setTeamForm({ name: '', code: '' });
      setTimeout(() => setSuccess(null), 3000);
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Failed to create team');
      setTimeout(() => setError(null), 5000);
    },
  });

  const deleteTeamMutation = useMutation({
    mutationFn: adminApi.deleteTeam,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      setSuccess('Team removed from division successfully!');
      setTimeout(() => setSuccess(null), 3000);
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Failed to remove team');
      setTimeout(() => setError(null), 5000);
    },
  });

  // Matchday Mutations
  const createMatchdayMutation = useMutation({
    mutationFn: adminApi.createMatchday,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matchdays'] });
      setSuccess('Matchday created successfully!');
      setMatchdayForm({ name: '', number: 1, startDate: '', endDate: '' });
      setTimeout(() => setSuccess(null), 3000);
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Failed to create matchday');
      setTimeout(() => setError(null), 5000);
    },
  });

  const updateMatchdayStatusMutation = useMutation({
    mutationFn: ({ matchdayId, status }: { matchdayId: number; status: string }) =>
      adminApi.updateMatchdayStatus(matchdayId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matchdays'] });
      setSuccess('Matchday status updated!');
      setTimeout(() => setSuccess(null), 3000);
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Failed to update status');
      setTimeout(() => setError(null), 5000);
    },
  });

  const createFixtureMutation = useMutation({
    mutationFn: adminApi.createFixture,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fixtures'] });
      setSuccess('Fixture created successfully!');
      setFixtureForm({ homeTeamId: 0, awayTeamId: 0 });
      setTimeout(() => setSuccess(null), 3000);
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Failed to create fixture');
      setTimeout(() => setError(null), 5000);
    },
  });

  const updateResultMutation = useMutation({
    mutationFn: ({ fixtureId, request }: { fixtureId: number; request: UpdateResultRequest }) =>
      adminApi.updateFixtureResult(fixtureId, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['fixtures'] });
      setSuccess('Result updated successfully!');
      setTimeout(() => setSuccess(null), 3000);
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Failed to update result');
      setTimeout(() => setError(null), 5000);
    },
  });

  // Handlers
  const handleCreateDivision = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (!divisionForm.name.trim()) {
      setError('Division name is required');
      return;
    }
    if (!divisionForm.code.trim()) {
      setError('Division code is required');
      return;
    }
    if (!divisionForm.sportId) {
      setError('Please select a sport');
      return;
    }
    
    const request: CreateDivisionRequest = {
      name: divisionForm.name,
      code: divisionForm.code,
      sportId: divisionForm.sportId,
    };
    createDivisionMutation.mutate(request);
  };

  const handleDeleteDivision = (divisionId: number) => {
    if (window.confirm('Are you sure you want to delete this division? This will also delete all teams, matchdays, and fixtures in this division.')) {
      deleteDivisionMutation.mutate(divisionId);
    }
  };

  const handleCreateTeam = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (!selectedDivisionId) {
      setError('Please select a division first');
      return;
    }
    if (!teamForm.name.trim()) {
      setError('Team name is required');
      return;
    }
    if (!teamForm.code.trim()) {
      setError('Team code is required');
      return;
    }
    
    const request: CreateTeamRequest = {
      name: teamForm.name,
      code: teamForm.code,
      divisionId: selectedDivisionId,
    };
    createTeamMutation.mutate(request);
  };

  const handleDeleteTeam = (teamId: number) => {
    if (window.confirm('Are you sure you want to remove this team from the division?')) {
      deleteTeamMutation.mutate(teamId);
    }
  };

  const handleCreateMatchday = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (!selectedDivisionId) {
      setError('Please select a division first');
      return;
    }
    if (!matchdayForm.name.trim()) {
      setError('Matchday name is required');
      return;
    }
    if (!matchdayForm.number || matchdayForm.number < 1) {
      setError('Matchday number must be at least 1');
      return;
    }
    if (!matchdayForm.startDate) {
      setError('Start date is required');
      return;
    }
    
    // Convert local datetime to ISO UTC format
    const toUTCISOString = (localDatetime: string) => {
      const date = new Date(localDatetime);
      return date.toISOString();
    };
    
    const request: CreateMatchdayRequest = {
      name: matchdayForm.name,
      number: matchdayForm.number,
      divisionId: selectedDivisionId,
      startDate: toUTCISOString(matchdayForm.startDate),
      endDate: matchdayForm.endDate ? toUTCISOString(matchdayForm.endDate) : undefined,
    };
    createMatchdayMutation.mutate(request);
  };

  const handleCreateFixture = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    
    if (!selectedDivisionId) {
      setError('Please select a division first');
      return;
    }
    if (!selectedMatchdayId) {
      setError('Please select a matchday first');
      return;
    }
    if (!fixtureForm.homeTeamId || fixtureForm.homeTeamId === 0) {
      setError('Please select a home team');
      return;
    }
    if (!fixtureForm.awayTeamId || fixtureForm.awayTeamId === 0) {
      setError('Please select an away team');
      return;
    }
    if (fixtureForm.homeTeamId === fixtureForm.awayTeamId) {
      setError('Home and away teams must be different');
      return;
    }
    
    const request: CreateFixtureRequest = {
      matchdayId: selectedMatchdayId,
      homeTeamId: fixtureForm.homeTeamId,
      awayTeamId: fixtureForm.awayTeamId,
    };
    createFixtureMutation.mutate(request);
  };

  const handleUpdateResult = (fixtureId: number) => {
    const result = resultForm[fixtureId];
    if (result === undefined) {
      setError('Please enter both scores');
      return;
    }
    updateResultMutation.mutate({
      fixtureId,
      request: { homeScore: result.homeScore, awayScore: result.awayScore },
    });
  };

  const handleStatusChange = (matchdayId: number, status: string) => {
    updateMatchdayStatusMutation.mutate({ matchdayId, status });
  };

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
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <Shield className="h-8 w-8 text-purple-500" />
            Admin Panel
          </h1>
          <p className="text-muted-foreground mt-1">Manage matchdays, fixtures, and results</p>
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

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as AdminTab)}>
          <TabsList className="mb-6 flex-wrap h-auto gap-1">
            <TabsTrigger value="divisions" className="gap-2">
              <Layers className="h-4 w-4" />
              Divisions
            </TabsTrigger>
            <TabsTrigger value="teams" className="gap-2">
              <Users className="h-4 w-4" />
              Teams
            </TabsTrigger>
            <TabsTrigger value="matchdays" className="gap-2">
              <Calendar className="h-4 w-4" />
              Matchdays
            </TabsTrigger>
            <TabsTrigger value="fixtures" className="gap-2">
              <Trophy className="h-4 w-4" />
              Fixtures
            </TabsTrigger>
            <TabsTrigger value="results" className="gap-2">
              <Target className="h-4 w-4" />
              Results
            </TabsTrigger>
          </TabsList>

          {/* Divisions Tab */}
          <TabsContent value="divisions">
            <div className="space-y-6">
              <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>Create New Division</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateDivision} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-3">
                      <div className="space-y-2">
                        <Label htmlFor="divisionName">Name</Label>
                        <Input
                          id="divisionName"
                          type="text"
                          placeholder="e.g., Premier League"
                          value={divisionForm.name}
                          onChange={(e) => setDivisionForm({ ...divisionForm, name: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="divisionCode">Code</Label>
                        <Input
                          id="divisionCode"
                          type="text"
                          placeholder="e.g., EPL"
                          maxLength={10}
                          value={divisionForm.code}
                          onChange={(e) => setDivisionForm({ ...divisionForm, code: e.target.value.toUpperCase() })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="divisionSport">Sport</Label>
                        <Select
                          value={divisionForm.sportId ? String(divisionForm.sportId) : ''}
                          onValueChange={(value) => setDivisionForm({ ...divisionForm, sportId: Number(value) })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="-- Select Sport --" />
                          </SelectTrigger>
                          <SelectContent>
                            {sports?.map((sport: Sport) => (
                              <SelectItem key={sport.id} value={String(sport.id)}>{sport.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <Button
                      type="submit"
                      disabled={createDivisionMutation.isPending}
                      className="gap-2"
                    >
                      <Plus className="h-4 w-4" />
                      {createDivisionMutation.isPending ? 'Creating...' : 'Create Division'}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>Existing Divisions</CardTitle>
                </CardHeader>
                <CardContent>
                  {divisions && divisions.length > 0 ? (
                    <div className="space-y-3">
                      {divisions.map((div: Division) => (
                        <div key={div.id} className="p-4 rounded-lg bg-muted/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <strong className="text-foreground">{div.name}</strong>
                              <Badge variant="secondary">{div.code}</Badge>
                            </div>
                          </div>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDeleteDivision(div.id)}
                            disabled={deleteDivisionMutation.isPending}
                            className="gap-1"
                          >
                            <Trash2 className="h-4 w-4" />
                            Delete
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No divisions found. Create one above.</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Teams Tab */}
          <TabsContent value="teams">
            <div className="space-y-6">
              <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Select Division</CardTitle>
                </CardHeader>
                <CardContent>
                  <Select
                    value={selectedDivisionId ? String(selectedDivisionId) : ''}
                    onValueChange={(value) => {
                      setSelectedDivisionId(Number(value) || null);
                      setSelectedMatchdayId(null);
                    }}
                  >
                    <SelectTrigger className="w-full sm:w-[300px]">
                      <SelectValue placeholder="-- Select Division --" />
                    </SelectTrigger>
                    <SelectContent>
                      {divisions?.map((div: Division) => (
                        <SelectItem key={div.id} value={String(div.id)}>{div.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>

              <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>Add New Team</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateTeam} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="teamName">Team Name</Label>
                        <Input
                          id="teamName"
                          type="text"
                          placeholder="e.g., Manchester United"
                          value={teamForm.name}
                          onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="teamCode">Team Code</Label>
                        <Input
                          id="teamCode"
                          type="text"
                          placeholder="e.g., MUN"
                          maxLength={50}
                          value={teamForm.code}
                          onChange={(e) => setTeamForm({ ...teamForm, code: e.target.value.toUpperCase() })}
                          required
                        />
                      </div>
                    </div>
                    <Button
                      type="submit"
                      disabled={!selectedDivisionId || createTeamMutation.isPending}
                      className="gap-2"
                    >
                      <Plus className="h-4 w-4" />
                      {createTeamMutation.isPending ? 'Adding...' : 'Add Team'}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>Teams in Division</CardTitle>
                </CardHeader>
                <CardContent>
                  {!selectedDivisionId ? (
                    <p className="text-muted-foreground">Please select a division first</p>
                  ) : teams && teams.length > 0 ? (
                    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {teams.map((team: Team) => (
                        <div key={team.id} className="p-4 rounded-lg bg-muted/50 flex justify-between items-center gap-3">
                          <div>
                            <p className="font-semibold text-foreground">{team.name}</p>
                            <p className="text-xs text-muted-foreground">{team.code}</p>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteTeam(team.id)}
                            disabled={deleteTeamMutation.isPending}
                            className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No teams found in this division</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          {/* Matchdays Tab */}
          <TabsContent value="matchdays">
            <div className="space-y-6">
              <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Select Division</CardTitle>
                </CardHeader>
                <CardContent>
                  <Select
                    value={selectedDivisionId ? String(selectedDivisionId) : ''}
                    onValueChange={(value) => {
                      setSelectedDivisionId(Number(value) || null);
                      setSelectedMatchdayId(null);
                    }}
                  >
                    <SelectTrigger className="w-full sm:w-[300px]">
                      <SelectValue placeholder="-- Select Division --" />
                    </SelectTrigger>
                    <SelectContent>
                      {divisions?.map((div: Division) => (
                        <SelectItem key={div.id} value={String(div.id)}>{div.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>

              <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>Create New Matchday</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateMatchday} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="matchdayName">Name</Label>
                        <Input
                          id="matchdayName"
                          type="text"
                          placeholder="e.g., Matchday 1"
                          value={matchdayForm.name}
                          onChange={(e) => setMatchdayForm({ ...matchdayForm, name: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="matchdayNumber">Matchday Number</Label>
                        <Input
                          id="matchdayNumber"
                          type="number"
                          min={1}
                          value={matchdayForm.number}
                          onChange={(e) => setMatchdayForm({ ...matchdayForm, number: parseInt(e.target.value) })}
                          required
                        />
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="startDate">Start Date & Time</Label>
                        <Input
                          id="startDate"
                          type="datetime-local"
                          value={matchdayForm.startDate}
                          onChange={(e) => setMatchdayForm({ ...matchdayForm, startDate: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="endDate">End Date & Time (Optional)</Label>
                        <Input
                          id="endDate"
                          type="datetime-local"
                          value={matchdayForm.endDate}
                          onChange={(e) => setMatchdayForm({ ...matchdayForm, endDate: e.target.value })}
                        />
                      </div>
                    </div>
                    <Button
                      type="submit"
                      disabled={!selectedDivisionId || createMatchdayMutation.isPending}
                    >
                      {createMatchdayMutation.isPending ? 'Creating...' : 'Create Matchday'}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>Existing Matchdays</CardTitle>
                </CardHeader>
                <CardContent>
                  {!selectedDivisionId ? (
                    <p className="text-muted-foreground">Please select a division first</p>
                  ) : matchdays && matchdays.length > 0 ? (
                    <div className="space-y-3">
                      {matchdays.map((matchday: Matchday) => {
                        const effectiveStatus = matchday.computedStatus || matchday.status;
                        return (
                          <div key={matchday.id} className="p-4 rounded-lg bg-muted/50 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <strong className="text-foreground">{matchday.name}</strong>
                                {getStatusBadge(effectiveStatus)}
                                {matchday.predictionsOpen && (
                                  <span className="text-primary text-xs flex items-center gap-1">
                                    <CheckCircle className="h-3 w-3" /> Open
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground">
                                Deadline: {new Date(matchday.endDate || matchday.startDate).toLocaleString()}
                              </p>
                            </div>
                            <Select
                              value={matchday.status}
                              onValueChange={(status) => handleStatusChange(matchday.id, status)}
                            >
                              <SelectTrigger className="w-[140px]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="UPCOMING">UPCOMING</SelectItem>
                                <SelectItem value="IN_PROGRESS">IN_PROGRESS</SelectItem>
                                <SelectItem value="COMPLETED">COMPLETED</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No matchdays found for this division</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Fixtures Tab */}
          <TabsContent value="fixtures">
            <div className="space-y-6">
              <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Select Division</CardTitle>
                </CardHeader>
                <CardContent>
                  <Select
                    value={selectedDivisionId ? String(selectedDivisionId) : ''}
                    onValueChange={(value) => {
                      setSelectedDivisionId(Number(value) || null);
                      setSelectedMatchdayId(null);
                    }}
                  >
                    <SelectTrigger className="w-full sm:w-[300px]">
                      <SelectValue placeholder="-- Select Division --" />
                    </SelectTrigger>
                    <SelectContent>
                      {divisions?.map((div: Division) => (
                        <SelectItem key={div.id} value={String(div.id)}>{div.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>

              <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>Select Matchday</CardTitle>
                </CardHeader>
                <CardContent>
                  <Select
                    value={selectedMatchdayId ? String(selectedMatchdayId) : ''}
                    onValueChange={(value) => setSelectedMatchdayId(Number(value) || null)}
                    disabled={!selectedDivisionId}
                  >
                    <SelectTrigger className="w-full sm:w-[300px]">
                      <SelectValue placeholder="-- Select Matchday --" />
                    </SelectTrigger>
                    <SelectContent>
                      {matchdays?.map((md: Matchday) => (
                        <SelectItem key={md.id} value={String(md.id)}>{md.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>

              <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>Create New Fixture</CardTitle>
                </CardHeader>
                <CardContent>
                  {(() => {
                    const usedTeamIds = new Set(
                      fixtures?.flatMap((f: Fixture) => [f.homeTeam.id, f.awayTeam.id]) || []
                    );
                    const availableHomeTeams = teams?.filter((t: Team) => !usedTeamIds.has(t.id)) || [];
                    const availableAwayTeams = availableHomeTeams.filter((t: Team) => t.id !== fixtureForm.homeTeamId);
                    const allTeamsUsed = teams && teams.length > 0 && availableHomeTeams.length === 0;
                    
                    return allTeamsUsed ? (
                      <p className="text-muted-foreground italic">
                        All teams have been assigned to fixtures for this matchday.
                      </p>
                    ) : (
                      <form onSubmit={handleCreateFixture} className="space-y-4">
                        <div className="grid gap-4 sm:grid-cols-2">
                          <div className="space-y-2">
                            <Label>Home Team ({availableHomeTeams.length} available)</Label>
                            <Select
                              value={fixtureForm.homeTeamId ? String(fixtureForm.homeTeamId) : ''}
                              onValueChange={(value) => setFixtureForm({ ...fixtureForm, homeTeamId: Number(value), awayTeamId: 0 })}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="-- Select Home Team --" />
                              </SelectTrigger>
                              <SelectContent>
                                {availableHomeTeams.map((team: Team) => (
                                  <SelectItem key={team.id} value={String(team.id)}>{team.name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label>Away Team ({availableAwayTeams.length} available)</Label>
                            <Select
                              value={fixtureForm.awayTeamId ? String(fixtureForm.awayTeamId) : ''}
                              onValueChange={(value) => setFixtureForm({ ...fixtureForm, awayTeamId: Number(value) })}
                              disabled={fixtureForm.homeTeamId === 0}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="-- Select Away Team --" />
                              </SelectTrigger>
                              <SelectContent>
                                {availableAwayTeams.map((team: Team) => (
                                  <SelectItem key={team.id} value={String(team.id)}>{team.name}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <Button
                          type="submit"
                          disabled={!selectedMatchdayId || createFixtureMutation.isPending || fixtureForm.homeTeamId === 0 || fixtureForm.awayTeamId === 0}
                        >
                          {createFixtureMutation.isPending ? 'Creating...' : 'Create Fixture'}
                        </Button>
                      </form>
                    );
                  })()}
                </CardContent>
              </Card>

              <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>Fixtures in Selected Matchday</CardTitle>
                </CardHeader>
                <CardContent>
                  {!selectedMatchdayId ? (
                    <p className="text-muted-foreground">Please select a matchday first</p>
                  ) : fixtures && fixtures.length > 0 ? (
                    <div className="space-y-3">
                      {fixtures.map((fixture: Fixture) => (
                        <div key={fixture.id} className="p-4 rounded-lg bg-muted/50">
                          <div className="flex items-center justify-center gap-4">
                            <span className="font-semibold text-foreground">{fixture.homeTeam.name}</span>
                            <Badge variant={fixture.status === 'COMPLETED' ? 'success' : 'secondary'}>
                              {fixture.status === 'COMPLETED' ? `${fixture.homeScore} - ${fixture.awayScore}` : 'vs'}
                            </Badge>
                            <span className="font-semibold text-foreground">{fixture.awayTeam.name}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No fixtures found for this matchday</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Results Tab */}
          <TabsContent value="results">
            <div className="space-y-6">
              <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Select Division</CardTitle>
                </CardHeader>
                <CardContent>
                  <Select
                    value={selectedDivisionId ? String(selectedDivisionId) : ''}
                    onValueChange={(value) => {
                      setSelectedDivisionId(Number(value) || null);
                      setSelectedMatchdayId(null);
                    }}
                  >
                    <SelectTrigger className="w-full sm:w-[300px]">
                      <SelectValue placeholder="-- Select Division --" />
                    </SelectTrigger>
                    <SelectContent>
                      {divisions?.map((div: Division) => (
                        <SelectItem key={div.id} value={String(div.id)}>{div.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>

              <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>Select Matchday to Update Results</CardTitle>
                </CardHeader>
                <CardContent>
                  <Select
                    value={selectedMatchdayId ? String(selectedMatchdayId) : ''}
                    onValueChange={(value) => setSelectedMatchdayId(Number(value) || null)}
                    disabled={!selectedDivisionId}
                  >
                    <SelectTrigger className="w-full sm:w-[300px]">
                      <SelectValue placeholder="-- Select Matchday --" />
                    </SelectTrigger>
                    <SelectContent>
                      {matchdays?.map((md: Matchday) => (
                        <SelectItem key={md.id} value={String(md.id)}>{md.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </CardContent>
              </Card>

              <Card className="bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle>Update Fixture Results</CardTitle>
                </CardHeader>
                <CardContent>
                  {!selectedMatchdayId ? (
                    <p className="text-muted-foreground">Please select a matchday first</p>
                  ) : fixtures && fixtures.length > 0 ? (
                    <div className="space-y-4">
                      {fixtures.map((fixture: Fixture) => (
                        <div key={fixture.id} className={cn(
                          "p-4 rounded-lg",
                          fixture.status === 'COMPLETED' ? "bg-primary/5 border border-primary/20" : "bg-muted/50"
                        )}>
                          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                            <span className="font-semibold text-foreground text-right min-w-[140px]">{fixture.homeTeam.name}</span>
                            <div className="flex items-center gap-2">
                              <Input
                                type="number"
                                min={0}
                                className="w-16 text-center font-bold"
                                placeholder="0"
                                value={resultForm[fixture.id]?.homeScore ?? fixture.homeScore ?? ''}
                                onChange={(e) => setResultForm({
                                  ...resultForm,
                                  [fixture.id]: {
                                    ...resultForm[fixture.id],
                                    homeScore: parseInt(e.target.value) || 0,
                                    awayScore: resultForm[fixture.id]?.awayScore ?? fixture.awayScore ?? 0,
                                  }
                                })}
                              />
                              <span className="text-muted-foreground">-</span>
                              <Input
                                type="number"
                                min={0}
                                className="w-16 text-center font-bold"
                                placeholder="0"
                                value={resultForm[fixture.id]?.awayScore ?? fixture.awayScore ?? ''}
                                onChange={(e) => setResultForm({
                                  ...resultForm,
                                  [fixture.id]: {
                                    ...resultForm[fixture.id],
                                    homeScore: resultForm[fixture.id]?.homeScore ?? fixture.homeScore ?? 0,
                                    awayScore: parseInt(e.target.value) || 0,
                                  }
                                })}
                              />
                            </div>
                            <span className="font-semibold text-foreground text-left min-w-[140px]">{fixture.awayTeam.name}</span>
                            <Button
                              size="sm"
                              onClick={() => handleUpdateResult(fixture.id)}
                              disabled={updateResultMutation.isPending}
                              className="gap-1"
                            >
                              <Save className="h-4 w-4" />
                              Save
                            </Button>
                          </div>
                          {fixture.status === 'COMPLETED' && (
                            <p className="text-center mt-2 text-primary text-xs flex items-center justify-center gap-1">
                              <CheckCircle className="h-3 w-3" /> Result saved
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No fixtures found for this matchday</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default AdminPage;
