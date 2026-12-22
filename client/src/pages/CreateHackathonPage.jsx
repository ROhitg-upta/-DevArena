import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { createHackathonApi, uploadHackathonBannerApi } from '@/api/hackathon.api';
import { HackathonForm } from '@/components/hackathons/HackathonForm';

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

export function CreateHackathonPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const handleSubmit = async (payload, bannerFile) => {
    setSubmitting(true);
    setError('');
    setFieldErrors({});

    try {
      const response = await createHackathonApi(payload);
      const created = response.data.hackathon;

      if (bannerFile) {
        try {
          await uploadHackathonBannerApi(created.id, bannerFile);
        } catch (bannerErr) {
          navigate(`/dashboard/hackathons/${created.slug}/edit`, {
            replace: true,
            state: {
              bannerWarning:
                bannerErr.message || 'Draft created, but banner upload failed. Please retry.',
            },
          });
          return;
        }
      }

      navigate(`/dashboard/hackathons`, { replace: true });
    } catch (err) {
      setError(err.message || 'Failed to create hackathon draft.');
      setFieldErrors(mapFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
      <Link
        to="/dashboard/hackathons"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to My Hackathons
      </Link>

      <HackathonForm
        mode="create"
        onSubmit={handleSubmit}
        submitting={submitting}
        serverError={error}
        serverFieldErrors={fieldErrors}
      />
    </div>
  );
}
