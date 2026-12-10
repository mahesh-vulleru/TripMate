import { Heart } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { isPackageSaved, subscribeToSavedPackages, toggleSavedPackage } from './savedPackages';

export function SavedPackageButton({ slug, title }: { slug: string; title: string }) {
  const [saved, setSaved] = useState(() => isPackageSaved(slug));

  useEffect(() => subscribeToSavedPackages(() => setSaved(isPackageSaved(slug))), [slug]);

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      aria-pressed={saved}
      aria-label={`${saved ? 'Remove' : 'Save'} ${title} ${saved ? 'from' : 'to'} saved packages`}
      onClick={() => toggleSavedPackage(slug)}
    >
      <Heart className={`h-4 w-4 ${saved ? 'fill-current text-rose-600' : ''}`} aria-hidden="true" />
      {saved ? 'Saved' : 'Save'}
    </Button>
  );
}
