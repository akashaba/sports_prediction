import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, UserPlus, Users, Trophy, ChevronRight, Hash } from 'lucide-react';
import { leagueApi } from '../api/leagueApi';
import { adminApi } from '../api/adminApi';
import { Division } from '../types/league.types';
import Navbar from '../components/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const LeaguesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [createData, setCreateData] = useState({ name: '', divisionId: 0 });
  const [joinCode, setJoinCode] = useState('');
  const [joinError, setJoinError] = useState('');

  const { data: leagues = [], isLoading } = useQuery({
    queryKey: ['userLeagues'],
    queryFn: leagueApi.getUserLeagues,
  });

  const { data: divisions = [] } = useQuery({
    queryKey: ['divisions'],
    queryFn: adminApi.getAllDivisions,
  });

  const createMutation = useMutation({
    mutationFn: leagueApi.createLeague,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userLeagues'] });
      setShowCreateModal(false);
      setCreateData({ name: '', divisionId: 1 });
    },
  });

  const joinMutation = useMutation({
    mutationFn: leagueApi.joinLeague,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userLeagues'] });
      setShowJoinModal(false);
      setJoinCode('');
      setJoinError('');
    },
    onError: (error: any) => {
      setJoinError(error.response?.data?.message || 'Failed to join league');
    },
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    createMutation.mutate(createData);
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    joinMutation.mutate({ code: joinCode.toUpperCase() });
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
              My Leagues
            </h1>
            <p className="text-muted-foreground mt-1">Manage your prediction leagues</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => {
              setCreateData({ name: '', divisionId: 0 });
              queryClient.invalidateQueries({ queryKey: ['divisions'] });
              setShowCreateModal(true);
            }} className="gap-2">
              <Plus className="h-4 w-4" />
              Create League
            </Button>
            <Button onClick={() => setShowJoinModal(true)} variant="warning" className="gap-2">
              <UserPlus className="h-4 w-4" />
              Join League
            </Button>
          </div>
        </div>

        {/* Leagues Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : leagues && Array.isArray(leagues) && leagues.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {leagues.map((league) => (
              <Card key={league.id} className="bg-card/80 backdrop-blur-sm border-t-4 border-t-primary hover:shadow-lg transition-all hover:-translate-y-1">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-primary" />
                    {league.name}
                  </CardTitle>
                  <CardDescription className="flex items-center gap-4">
                    <span className="flex items-center gap-1">
                      <Hash className="h-4 w-4" />
                      {league.code}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="h-4 w-4" />
                      {league.members.length} members
                    </span>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Link to={`/leagues/${league.id}`}>
                    <Button className="w-full gap-2">
                      View League
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="bg-card/80 backdrop-blur-sm">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Trophy className="h-16 w-16 text-muted-foreground/50 mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">No Leagues Yet</h3>
              <p className="text-muted-foreground text-center mb-6">
                You haven't joined any leagues yet. Create one or join using a code!
              </p>
              <div className="flex gap-3">
                <Button onClick={() => {
                  setCreateData({ name: '', divisionId: 0 });
                  queryClient.invalidateQueries({ queryKey: ['divisions'] });
                  setShowCreateModal(true);
                }} className="gap-2">
                  <Plus className="h-4 w-4" />
                  Create League
                </Button>
                <Button onClick={() => setShowJoinModal(true)} variant="warning" className="gap-2">
                  <UserPlus className="h-4 w-4" />
                  Join League
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Create League Modal */}
        <Dialog open={showCreateModal} onOpenChange={setShowCreateModal}>
          <DialogContent className="bg-card">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-primary" />
                Create League
              </DialogTitle>
              <DialogDescription>
                Create a new prediction league and invite your friends
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="leagueName">League Name</Label>
                <Input
                  id="leagueName"
                  type="text"
                  placeholder="Enter league name"
                  value={createData.name}
                  onChange={(e) => setCreateData({ ...createData, name: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="division">Division</Label>
                <Select
                  value={createData.divisionId ? String(createData.divisionId) : ''}
                  onValueChange={(value) => setCreateData({ ...createData, divisionId: Number(value) })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a division" />
                  </SelectTrigger>
                  <SelectContent>
                    {divisions.map((div: Division) => (
                      <SelectItem key={div.id} value={String(div.id)}>{div.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full" disabled={createMutation.isPending || !createData.divisionId}>
                {createMutation.isPending ? 'Creating...' : 'Create League'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>

        {/* Join League Modal */}
        <Dialog open={showJoinModal} onOpenChange={setShowJoinModal}>
          <DialogContent className="bg-card">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-amber-500" />
                Join League
              </DialogTitle>
              <DialogDescription>
                Enter the 6-character code to join an existing league
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleJoin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="joinCode">League Code</Label>
                <Input
                  id="joinCode"
                  type="text"
                  placeholder="Enter 6-character code"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                  maxLength={6}
                  required
                  className="uppercase tracking-widest text-center text-lg font-mono"
                />
              </div>
              {joinError && (
                <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-md text-destructive text-sm">
                  {joinError}
                </div>
              )}
              <Button type="submit" variant="warning" className="w-full" disabled={joinMutation.isPending}>
                {joinMutation.isPending ? 'Joining...' : 'Join League'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
};

export default LeaguesPage;
