import { ArrowLeft, Heart, MapPin, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { fetchDestinations, fetchWishlist, removeSavedDestination } from '@/features/explore/destinationApi';
import type { Destination } from '@/features/explore/types';
import { getApiErrorMessage } from '@/lib/api';

export function SavedDestinationsPage() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  const loadSaved = useCallback(async (signal: AbortSignal) => {
    setLoading(true);
    setError(null);
    try {
      const ids = await fetchWishlist(signal);
      if (!ids.length) { setDestinations([]); return; }
      const first = await fetchDestinations({ page: 1, limit: 24 }, signal);
      const remaining = await Promise.all(Array.from({ length: Math.max(0, first.pagination.totalPages - 1) }, (_, index) => fetchDestinations({ page: index + 2, limit: 24 }, signal)));
      const catalog = [...first.data.items, ...remaining.flatMap((result) => result.data.items)];
      setDestinations(ids.flatMap((id) => { const found = catalog.find((item) => item.id === id); return found ? [found] : []; }));
    } catch (cause) {
      if (!signal.aborted) setError(getApiErrorMessage(cause, 'Could not load your saved destinations.'));
    } finally { if (!signal.aborted) setLoading(false); }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadSaved(controller.signal);
    return () => controller.abort();
  }, [loadSaved, retry]);

  const remove = async (destination: Destination) => {
    setBusyId(destination.id);
    setError(null);
    setNotice(null);
    try {
      await removeSavedDestination(destination.id);
      setDestinations((current) => current.filter((item) => item.id !== destination.id));
      setNotice(`${destination.name} removed from your saved destinations.`);
    } catch (cause) { setError(getApiErrorMessage(cause, 'Could not remove this destination.')); }
    finally { setBusyId(null); }
  };

  return <div className="mx-auto max-w-7xl space-y-7">
    <header>
      <Link to="/dashboard" className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-charcoal-900"><ArrowLeft className="h-4 w-4" />Traveler overview</Link>
      <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-600">Your travel shortlist</p><h1 className="text-3xl font-extrabold tracking-tight text-charcoal-900">Saved destinations</h1><p className="mt-2 text-sm text-muted-foreground">Keep places you love close while you plan your next trip.</p></div>{!loading && !error && <Badge variant="secondary">{destinations.length} {destinations.length === 1 ? 'destination' : 'destinations'} saved</Badge>}</div>
    </header>
    {error && <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"><span>{error}</span><Button variant="outline" onClick={() => setRetry((value) => value + 1)}><RefreshCw className="h-4 w-4" />Try again</Button></div>}
    {notice && <p role="status" className="rounded-lg border border-border bg-card px-4 py-3 text-sm text-charcoal-800">{notice}</p>}
    {loading ? <div role="status" aria-label="Loading saved destinations" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{[1, 2, 3].map((item) => <div key={item} className="h-80 animate-pulse rounded-xl border border-border bg-card" />)}</div>
      : !error && destinations.length === 0 ? <Card className="border-dashed"><CardContent className="flex flex-col items-center py-12 text-center"><Heart className="h-8 w-8 text-gold-600" /><h2 className="mt-3 font-bold text-charcoal-900">Your shortlist is empty</h2><p className="mt-1 max-w-md text-sm text-muted-foreground">Save a destination from its details page and it will appear here.</p><Link to="/explore" className="mt-5"><Button>Explore destinations</Button></Link></CardContent></Card>
        : !error && <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{destinations.map((destination) => <Card key={destination.id} className="overflow-hidden"><Link to={`/explore/${destination.slug}`} className="relative block h-52 bg-cream-100"><img src={destination.imageUrl} alt={`${destination.name}, ${destination.country}`} className="h-full w-full object-cover" /><Badge className="absolute left-3 top-3 border-none bg-cream-50 text-charcoal-900 capitalize">{destination.category}</Badge></Link><CardContent className="space-y-4 p-5"><div><h2 className="font-bold text-charcoal-900">{destination.name}</h2><p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="h-4 w-4" />{destination.location}, {destination.country}</p><p className="mt-3 line-clamp-2 text-sm leading-6 text-muted-foreground">{destination.description}</p></div><div className="flex items-center justify-between gap-3"><Link to={`/explore/${destination.slug}`} className="text-sm font-semibold text-charcoal-900 hover:underline">View destination</Link><Button size="sm" variant="outline" disabled={busyId === destination.id} onClick={() => void remove(destination)}><Heart className="h-4 w-4 fill-current text-rose-600" />{busyId === destination.id ? 'Removing…' : 'Remove'}</Button></div></CardContent></Card>)}</div>}
  </div>;
}
