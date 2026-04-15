"use client"

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { searchTaxpayer, addClient } from '@/app/actions/client';
import { Plus } from 'lucide-react';

export function ClientDirectory() {
  const [clients, setClients] = useState([
    { id: '1', name: 'Acme Corp', gst: '27AADCB2230M1Z2', status: 'Active' },
    { id: '2', name: 'Pioneer Services', gst: '27AAACP9230L1Z4', status: 'Active' },
  ]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newGst, setNewGst] = useState('');
  const [isFetching, setIsFetching] = useState(false);
  const [gstData, setGstData] = useState<any>(null);
  const [error, setError] = useState('');

  const handleFetchGST = async () => {
    setIsFetching(true);
    setError('');
    
    // Call the server action which uses mock GST data engine
    const result = await searchTaxpayer(newGst);
    if (result.success) {
      // Map from new response shape to expected shape
      const d = result.data;
      setGstData({
        gstin: d.gstin, legalName: d.lgnm, status: d.sts,
        stateName: d.stateName, stateCode: d.stateCode, bussNature: d.nba?.[0] || 'N/A'
      });
    } else {
      setError(result.error || 'Failed to fetch');
    }
    
    setIsFetching(false);
  };

  const handleAddClient = async () => {
    if (!gstData) return;

    // Call server action to add client to supabase
    // const addResult = await addClient(gstData.gstin, gstData.legalName, gstData.bussNature);
    // if (!addResult.success) { setError("Failed to add client"); return; }
    
    // For now we simulate optimistic update
    setClients(prev => [...prev, {
      id: Math.random().toString(),
      name: gstData.legalName,
      gst: gstData.gstin,
      status: gstData.status
    }]);

    setIsDialogOpen(false);
    setNewGst('');
    setGstData(null);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <div>
          <CardTitle>Client Directory</CardTitle>
          <CardDescription>A list of practice businesses you are tracking for tax and audit.</CardDescription>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <Button onClick={() => setIsDialogOpen(true)} className="gap-2 bg-blue-600 hover:bg-blue-700">
            <Plus className="w-4 h-4" /> Add Client
          </Button>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Client via GSTIN</DialogTitle>
              <DialogDescription>
                Enter the GSTIN of the client. Our system will automatically fetch their legal name and details from the GST servers.
              </DialogDescription>
            </DialogHeader>
            <div className="flex gap-2 items-center py-4">
              <Input 
                placeholder="Ex: 22AAAAA0000A1Z5" 
                value={newGst}
                onChange={(e) => setNewGst(e.target.value.toUpperCase())}
              />
              <Button onClick={handleFetchGST} disabled={isFetching || newGst.length < 15}>
                {isFetching ? "Fetching..." : "Verify"}
              </Button>
            </div>
            {error && <p className="text-red-500 text-sm">{error}</p>}
            
            {gstData && (
              <div className="bg-slate-50 p-4 rounded-md mt-2 text-sm space-y-2 border">
                <p><strong>Legal Name:</strong> {gstData.legalName}</p>
                <p><strong>Status:</strong> <Badge variant={gstData.status === 'Active' ? 'default' : 'destructive'}>{gstData.status}</Badge></p>
                <p><strong>State:</strong> {gstData.stateName} ({gstData.stateCode})</p>
                <p><strong>Nature:</strong> {gstData.bussNature}</p>
              </div>
            )}

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancel</Button>
              <Button disabled={!gstData} onClick={handleAddClient}>Save Client</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client Name</TableHead>
              <TableHead>GSTIN</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clients.map((c) => (
              <TableRow key={c.id}>
                <TableCell className="font-medium">{c.name}</TableCell>
                <TableCell>{c.gst}</TableCell>
                <TableCell>
                  <Badge variant={c.status === 'Active' ? 'default' : 'outline'}>{c.status}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
