import { Link } from 'react-router'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { deleteChain, listChains, resendInvite } from '@/chains/chainsApi'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

export function ChainsListPage() {
  const queryClient = useQueryClient()

  const chainsQuery = useQuery({
    queryKey: ['chains'],
    queryFn: listChains,
  })

  const resendInviteMutation = useMutation({
    mutationFn: resendInvite,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['chains'] }),
  })

  const deleteChainMutation = useMutation({
    mutationFn: deleteChain,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['chains'] }),
  })

  function handleDelete(chainId: string, chainName: string) {
    if (window.confirm(`Delete ${chainName}? This also deletes its restaurants and staff.`)) {
      deleteChainMutation.mutate(chainId)
    }
  }

  return (
    <div className="p-4 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Chains</h1>
        <Button asChild>
          <Link to="/chains/new">New chain</Link>
        </Button>
      </div>

      {chainsQuery.isPending && <p className="text-muted-foreground text-sm">Loading…</p>}
      {chainsQuery.isError && (
        <p role="alert" className="text-destructive text-sm">
          Failed to load chains.
        </p>
      )}

      {chainsQuery.data && chainsQuery.data.length === 0 && (
        <p className="text-muted-foreground text-sm">No chains yet.</p>
      )}

      {chainsQuery.data && chainsQuery.data.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Admin email</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Restaurants</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {chainsQuery.data.map((chain) => (
              <TableRow key={chain.id}>
                <TableCell className="font-medium">{chain.name}</TableCell>
                <TableCell>{chain.adminEmail}</TableCell>
                <TableCell>
                  <Badge variant={chain.adminAccountStatus === 'Active' ? 'default' : 'secondary'}>
                    {chain.adminAccountStatus}
                  </Badge>
                </TableCell>
                <TableCell>{chain.restaurantCount}</TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    {chain.adminAccountStatus === 'Pending' && (
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={resendInviteMutation.isPending}
                        onClick={() => resendInviteMutation.mutate(chain.id)}
                      >
                        Resend invite
                      </Button>
                    )}
                    <Button
                      variant="destructive"
                      size="sm"
                      disabled={deleteChainMutation.isPending}
                      onClick={() => handleDelete(chain.id, chain.name)}
                    >
                      Delete
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}
