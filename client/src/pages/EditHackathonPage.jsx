import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, ImagePlus, Loader2, Upload } from 'lucide-react';
import {
  getHackathonBySlugApi,
  updateHackathonApi,
  uploadHackathonBannerApi,
} from '@/api/hackathon.api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/hackathons/EmptyState';
import { HackathonForm } from '@/components/hackathons/HackathonForm';
import { StatusBadge } from '@/components/hackathons/StatusBadge';

const ALLOWED_BANNER_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BANNER_BYTES = 3 * 1024 * 1024;

const mapFieldErrors = (err) => {
  const issues = err?.data?.errors;
  if (!Array.isArray(issues)) return {};
  const mapped = {};
  for (const issue of issues) {
    const key = issue.field.replace(/^body\./, '');
    mapped[key] = issue.message;
  }
  return mapped;
};

export function EditHackathonPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = useRef(null);

  const [loading, setLoading] = useState(true);
  const [hackathon, setHackathon] = useState(null);
  const [loadError, setLoadError] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [serverError, setServerError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [bannerStatus, setBannerStatus] = useState(() =>
    location.state?.bannerWarning
      ? { type: 'error', text: location.state.bannerWarning }
      : { type: '', text: '' }
  );
  const [saveMessage, setSaveMessage] = useState('');

  const loadHackathon = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const response = await getHackathonBySlugApi(slug);
      setHackathon(response.data.hackathon);
    } catch (err) {
      setLoadError(err.message || 'Could not load hackathon.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadHackathon();
  }, [loadHackathon]);

  const handleBannerSelected = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !hackathon) return;

    setBannerStatus({ type: '', text: '' });
    if (!ALLOWED_BANNER_TYPES.has(file.type)) {
      setBannerStatus({ type: 'error', text: 'Only jpg, jpeg, png, and webp images are allowed.' });
      return;
    }
    if (file.size > MAX_BANNER_BYTES) {
      setBannerStatus({ type: 'error', text: 'Banner image must be 3MB or smaller.' });
      return;
    }

    setUploadingBanner(true);
    try {
      const response = await uploadHackathonBannerApi(hackathon.id, file);
      setHackathon(response.data.hackathon);
      setBannerStatus({ type: 'success', text: 'Banner updated successfully.' });
    } catch (err) {
      setBannerStatus({ type: 'error', text: err.message || 'Banner upload failed.' });
    } finally {
      setUploadingBanner(false);
    }
  };

  const handleSubmit = async (payload) => {
    if (!hackathon) return;
    setSubmitting(true);
    setServerError('');
    setSaveMessage('');
    setFieldErrors({});

    try {
      const response = await updateHackathonApi(hackathon.id, payload);
      const updated = response.data.hackathon;
      setHackathon(updated);
      setSaveMessage('Changes saved successfully.');
      if (updated.slug !== slug) {
        navigate(`/dashboard/hackathons/${updated.slug}/edit`, { replace: true });
      }
    } catch (err) {
      setServerError(err.message || 'Failed to update hackathon.');
      setFieldErrors(mapFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-4xl items-center justify-center px-4">
        <Loader2 className="h-6 w-6 animate-spin text-primary" aria-label="Loading hackathon" />
      </div>
    );
  }

  if (loadError || !hackathon) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState
          icon={AlertCircle}
          title="Cannot edit hackathon"
          description={loadError || 'Hackathon not found.'}
          action={
            <Button asChild>
              <Link to="/dashboard/hackathons">Back to Dashboard</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const bannerCard = (
    <Card>
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="text-lg">Event Banner</CardTitle>
          <CardDescription>JPG, JPEG, PNG, or WebP · Max 3MB (16:9 recommended)</CardDescription>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={uploadingBanner}
          onClick={() => fileInputRef.current?.click()}
        >
          {uploadingBanner ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          {hackathon.banner?.url ? 'Replace Banner' : 'Upload Banner'}
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={handleBannerSelected}
        />
      </CardHeader>
      <CardContent className="space-y-3">
        {bannerStatus.text && (
          <div
            role={bannerStatus.type === 'error' ? 'alert' : 'status'}
            className={
              bannerStatus.type === 'error'
                ? 'rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive'
                : 'flex items-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-400'
            }
          >
            {bannerStatus.type === 'success' && <CheckCircle2 className="h-4 w-4" />}
            <span>{bannerStatus.text}</span>
          </div>
        )}
        <div className="overflow-hidden rounded-xl border border-border bg-muted/40">
          {hackathon.banner?.url ? (
            <img
              src={hackathon.banner.url}
              alt={hackathon.title}
              className="aspect-[16/7] w-full object-cover"
            />
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex aspect-[16/6] w-full flex-col items-center justify-center gap-2 text-sm text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <ImagePlus className="h-8 w-8 text-primary" />
              <span>No banner uploaded yet — click to upload</span>
            </button>
          )}
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/dashboard/hackathons"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to My Hackathons
        </Link>
        <div className="flex items-center gap-2">
          <StatusBadge status={hackathon.status} />
          <Button variant="outline" size="sm" asChild>
            <Link to={`/hackathons/${hackathon.slug}`}>Preview</Link>
          </Button>
        </div>
      </div>

      {saveMessage && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-400"
        >
          <CheckCircle2 className="h-4 w-4" />
          {saveMessage}
        </div>
      )}

      {bannerCard}

      <HackathonForm
        key={hackathon.id}
        mode="edit"
        initialData={hackathon}
        onSubmit={handleSubmit}
        submitting={submitting}
        serverError={serverError}
        serverFieldErrors={fieldErrors}
        bannerUploadSlot={
          <div className="rounded-lg border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
            Use the Event Banner panel above to upload or replace your banner image anytime.
          </div>
        }
      />
    </div>
  );
}
