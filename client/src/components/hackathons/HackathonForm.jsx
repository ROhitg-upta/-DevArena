import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

const STEPS = [
  { id: 1, title: 'Basics' },
  { id: 2, title: 'Schedule & Mode' },
  { id: 3, title: 'Teams & Rules' },
  { id: 4, title: 'Banner & Review' },
];

const ALLOWED_BANNER_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_BANNER_BYTES = 3 * 1024 * 1024;

const toDateTimeLocal = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
};

const defaultSchedule = () => {
  const day = 86400000;
  return {
    registrationDeadline: toDateTimeLocal(Date.now() + 7 * day),
    startDate: toDateTimeLocal(Date.now() + 9 * day),
    endDate: toDateTimeLocal(Date.now() + 11 * day),
  };
};

export function HackathonForm({
  mode = 'create',
  initialData = null,
  onSubmit,
  submitting = false,
  serverError = '',
  serverFieldErrors = {},
  bannerUploadSlot = null,
}) {
  const fileInputRef = useRef(null);
  const [step, setStep] = useState(1);
  const [tagInput, setTagInput] = useState('');
  const [ruleInput, setRuleInput] = useState('');
  const [localError, setLocalError] = useState('');
  const [bannerFile, setBannerFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState(initialData?.banner?.url || '');

  const [form, setForm] = useState(() => {
    const schedule = defaultSchedule();
    return {
      title: initialData?.title || '',
      theme: initialData?.theme || '',
      description: initialData?.description || '',
      tags: initialData?.tags || [],
      mode: initialData?.mode || 'online',
      venue: initialData?.venue || '',
      registrationDeadline: initialData?.registrationDeadline
        ? toDateTimeLocal(initialData.registrationDeadline)
        : schedule.registrationDeadline,
      startDate: initialData?.startDate
        ? toDateTimeLocal(initialData.startDate)
        : schedule.startDate,
      endDate: initialData?.endDate ? toDateTimeLocal(initialData.endDate) : schedule.endDate,
      minTeamSize: initialData?.minTeamSize ?? 1,
      maxTeamSize: initialData?.maxTeamSize ?? 4,
      prizePool: initialData?.prizePool ?? 0,
      rules: initialData?.rules || [],
    };
  });

  useEffect(() => {
    if (!bannerFile) return undefined;
    const objectUrl = URL.createObjectURL(bannerFile);
    setBannerPreview(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [bannerFile]);

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (localError) setLocalError('');
  };

  const addTag = () => {
    const normalized = tagInput.trim().toLowerCase().replace(/^#/, '');
    if (!normalized) return;
    if (form.tags.length >= 10) {
      setLocalError('You can add up to 10 tags.');
      return;
    }
    if (form.tags.includes(normalized)) {
      setTagInput('');
      return;
    }
    setField('tags', [...form.tags, normalized.slice(0, 30)]);
    setTagInput('');
  };

  const addRule = () => {
    const text = ruleInput.trim();
    if (!text) return;
    if (text.length < 3) {
      setLocalError('Each rule must be at least 3 characters.');
      return;
    }
    if (form.rules.length >= 20) {
      setLocalError('You can add up to 20 rules.');
      return;
    }
    setField('rules', [...form.rules, text.slice(0, 300)]);
    setRuleInput('');
  };

  const handleBannerChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (!ALLOWED_BANNER_TYPES.has(file.type)) {
      setLocalError('Banner must be a jpg, jpeg, png, or webp image.');
      return;
    }
    if (file.size > MAX_BANNER_BYTES) {
      setLocalError('Banner image must be 3MB or smaller.');
      return;
    }
    setLocalError('');
    setBannerFile(file);
  };

  const validateStep = (targetStep) => {
    if (targetStep === 1) {
      if (form.title.trim().length < 5) return 'Title must be at least 5 characters.';
      if (form.theme.trim().length < 2) return 'Theme is required (min 2 characters).';
      if (form.description.trim().length < 50) return 'Description must be at least 50 characters.';
    }
    if (targetStep === 2) {
      if ((form.mode === 'offline' || form.mode === 'hybrid') && !form.venue.trim()) {
        return 'Venue is required for offline and hybrid hackathons.';
      }
      const reg = new Date(form.registrationDeadline).getTime();
      const start = new Date(form.startDate).getTime();
      const end = new Date(form.endDate).getTime();
      if (!reg || !start || !end) return 'All schedule dates are required.';
      if (reg >= start) return 'Registration deadline must be before start date.';
      if (end <= start) return 'End date must be after start date.';
    }
    if (targetStep === 3) {
      const minT = Number(form.minTeamSize);
      const maxT = Number(form.maxTeamSize);
      if (minT < 1 || maxT > 10 || minT > maxT) {
        return 'Team sizes must be between 1–10 and min cannot exceed max.';
      }
      if (Number(form.prizePool) < 0) return 'Prize pool cannot be negative.';
    }
    return '';
  };

  const goNext = () => {
    const err = validateStep(step);
    if (err) {
      setLocalError(err);
      return;
    }
    setLocalError('');
    setStep((prev) => Math.min(4, prev + 1));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    for (const s of [1, 2, 3]) {
      const err = validateStep(s);
      if (err) {
        setStep(s);
        setLocalError(err);
        return;
      }
    }

    const payload = {
      title: form.title.trim(),
      theme: form.theme.trim(),
      description: form.description.trim(),
      tags: form.tags,
      mode: form.mode,
      venue: form.mode === 'online' ? '' : form.venue.trim(),
      registrationDeadline: new Date(form.registrationDeadline).toISOString(),
      startDate: new Date(form.startDate).toISOString(),
      endDate: new Date(form.endDate).toISOString(),
      minTeamSize: Number(form.minTeamSize),
      maxTeamSize: Number(form.maxTeamSize),
      prizePool: Number(form.prizePool) || 0,
      rules: form.rules,
    };

    onSubmit(payload, bannerFile);
  };

  const errorBanner = localError || serverError;
  const datesValid =
    new Date(form.registrationDeadline) < new Date(form.startDate) &&
    new Date(form.endDate) > new Date(form.startDate);

  const readiness = [
    { label: 'Valid schedule dates', ready: datesValid },
    { label: 'At least 1 rule added', ready: form.rules.length > 0 },
    {
      label: 'Banner image uploaded',
      ready: Boolean(bannerPreview || initialData?.banner?.url),
    },
    {
      label: 'Venue provided (offline/hybrid)',
      ready: form.mode === 'online' || Boolean(form.venue.trim()),
    },
  ];

  return (
    <Card>
      <CardHeader className="space-y-4">
        <div className="space-y-1">
          <CardTitle className="text-xl">
            {mode === 'create' ? 'Create Hackathon Draft' : 'Edit Hackathon Details'}
          </CardTitle>
          <CardDescription>
            {mode === 'create'
              ? 'Save as draft now, then upload a banner and add rules to publish.'
              : 'Update details anytime while in draft or published status.'}
          </CardDescription>
        </div>

        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4" aria-label="Form steps">
          {STEPS.map((item) => {
            const active = step === item.id;
            const completed = step > item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (mode === 'edit' || item.id <= step) {
                      setLocalError('');
                      setStep(item.id);
                    }
                  }}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-lg border px-3 py-2 text-left text-xs font-medium transition-colors cursor-pointer',
                    active
                      ? 'border-primary bg-primary/10 text-foreground'
                      : completed
                        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                        : 'border-border bg-muted/30 text-muted-foreground'
                  )}
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-current text-[10px] font-bold">
                    {item.id}
                  </span>
                  <span className="truncate">{item.title}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-5" noValidate>
          {errorBanner && (
            <div
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              {errorBanner}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="hk-title">Hackathon Title</Label>
                <Input
                  id="hk-title"
                  placeholder="e.g. DevArena Winter Buildathon 2027"
                  value={form.title}
                  onChange={(e) => setField('title', e.target.value)}
                  maxLength={100}
                />
                {serverFieldErrors.title && (
                  <p className="text-xs text-destructive">{serverFieldErrors.title}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="hk-theme">Theme</Label>
                <Input
                  id="hk-theme"
                  placeholder="e.g. AI Agents, FinTech, Climate Tech"
                  value={form.theme}
                  onChange={(e) => setField('theme', e.target.value)}
                  maxLength={60}
                />
                {serverFieldErrors.theme && (
                  <p className="text-xs text-destructive">{serverFieldErrors.theme}</p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="hk-description">Description</Label>
                  <span className="text-xs text-muted-foreground">
                    {form.description.length}/5000 (min 50)
                  </span>
                </div>
                <Textarea
                  id="hk-description"
                  placeholder="Explain the mission, tracks, judging expectations, and who should participate..."
                  value={form.description}
                  onChange={(e) => setField('description', e.target.value)}
                  className="min-h-[140px]"
                  maxLength={5000}
                />
                {serverFieldErrors.description && (
                  <p className="text-xs text-destructive">{serverFieldErrors.description}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="hk-tags">Tags (max 10)</Label>
                <div className="flex gap-2">
                  <Input
                    id="hk-tags"
                    placeholder="Type a tag and click Add"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addTag();
                      }
                    }}
                  />
                  <Button type="button" variant="outline" onClick={addTag}>
                    <Plus className="h-4 w-4" />
                    Add
                  </Button>
                </div>
                {form.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {form.tags.map((tag) => (
                      <Badge key={tag} variant="secondary" className="gap-1 pr-1.5">
                        #{tag}
                        <button
                          type="button"
                          onClick={() =>
                            setField(
                              'tags',
                              form.tags.filter((item) => item !== tag)
                            )
                          }
                          aria-label={`Remove tag ${tag}`}
                          className="rounded-full p-0.5 hover:bg-muted"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <fieldset className="space-y-2">
                <Label asChild>
                  <legend>Event Mode</legend>
                </Label>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {['online', 'offline', 'hybrid'].map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setField('mode', option)}
                      aria-pressed={form.mode === option}
                      className={cn(
                        'rounded-lg border px-4 py-3 text-sm font-medium capitalize transition-colors cursor-pointer',
                        form.mode === option
                          ? 'border-primary bg-primary/10 text-foreground'
                          : 'border-border bg-background text-muted-foreground hover:border-primary/40'
                      )}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </fieldset>

              {(form.mode === 'offline' || form.mode === 'hybrid') && (
                <div className="space-y-2">
                  <Label htmlFor="hk-venue">Venue</Label>
                  <Input
                    id="hk-venue"
                    placeholder="Building, Campus, City"
                    value={form.venue}
                    onChange={(e) => setField('venue', e.target.value)}
                    maxLength={200}
                  />
                  {serverFieldErrors.venue && (
                    <p className="text-xs text-destructive">{serverFieldErrors.venue}</p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="hk-reg-deadline">Registration Deadline</Label>
                  <Input
                    id="hk-reg-deadline"
                    type="datetime-local"
                    value={form.registrationDeadline}
                    onChange={(e) => setField('registrationDeadline', e.target.value)}
                  />
                  {serverFieldErrors.registrationDeadline && (
                    <p className="text-xs text-destructive">
                      {serverFieldErrors.registrationDeadline}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="hk-start">Start Date</Label>
                  <Input
                    id="hk-start"
                    type="datetime-local"
                    value={form.startDate}
                    onChange={(e) => setField('startDate', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="hk-end">End Date</Label>
                  <Input
                    id="hk-end"
                    type="datetime-local"
                    value={form.endDate}
                    onChange={(e) => setField('endDate', e.target.value)}
                  />
                  {serverFieldErrors.endDate && (
                    <p className="text-xs text-destructive">{serverFieldErrors.endDate}</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="hk-min-team">Min Team Size</Label>
                  <Input
                    id="hk-min-team"
                    type="number"
                    min={1}
                    max={10}
                    value={form.minTeamSize}
                    onChange={(e) => setField('minTeamSize', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hk-max-team">Max Team Size</Label>
                  <Input
                    id="hk-max-team"
                    type="number"
                    min={1}
                    max={10}
                    value={form.maxTeamSize}
                    onChange={(e) => setField('maxTeamSize', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="hk-prize">Prize Pool (USD)</Label>
                  <Input
                    id="hk-prize"
                    type="number"
                    min={0}
                    step="100"
                    value={form.prizePool}
                    onChange={(e) => setField('prizePool', e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="hk-rule">Rules & Guidelines (max 20)</Label>
                <div className="flex gap-2">
                  <Input
                    id="hk-rule"
                    placeholder="e.g. All code must be written during the hackathon window."
                    value={ruleInput}
                    onChange={(e) => setRuleInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addRule();
                      }
                    }}
                  />
                  <Button type="button" variant="outline" onClick={addRule}>
                    <Plus className="h-4 w-4" />
                    Add
                  </Button>
                </div>

                {form.rules.length > 0 ? (
                  <ul className="space-y-2 pt-2">
                    {form.rules.map((rule, index) => (
                      <li
                        key={index}
                        className="flex items-start justify-between gap-3 rounded-lg border border-border bg-muted/40 px-3 py-2 text-sm"
                      >
                        <span className="leading-relaxed">
                          <span className="mr-2 font-semibold text-primary">{index + 1}.</span>
                          {rule}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setField(
                              'rules',
                              form.rules.filter((_, i) => i !== index)
                            )
                          }
                          aria-label={`Remove rule ${index + 1}`}
                          className="shrink-0 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    At least one rule is required before publishing.
                  </p>
                )}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              {bannerUploadSlot ? (
                bannerUploadSlot
              ) : (
                <div className="space-y-2">
                  <Label>Banner Image (optional for draft, required to publish)</Label>
                  <div className="overflow-hidden rounded-xl border border-dashed border-border bg-muted/30">
                    {bannerPreview ? (
                      <div className="relative aspect-[16/7] w-full">
                        <img
                          src={bannerPreview}
                          alt="Banner preview"
                          className="h-full w-full object-cover"
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          className="absolute right-3 bottom-3"
                          onClick={() => fileInputRef.current?.click()}
                        >
                          Change banner
                        </Button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex w-full flex-col items-center justify-center gap-2 px-4 py-10 text-sm text-muted-foreground hover:text-foreground cursor-pointer"
                      >
                        <ImagePlus className="h-8 w-8 text-primary" />
                        <span className="font-medium text-foreground">Click to select banner</span>
                        <span className="text-xs">JPG, JPEG, PNG, or WebP · Max 3MB (16:9 recommended)</span>
                      </button>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={handleBannerChange}
                    />
                  </div>
                </div>
              )}

              <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-3">
                <h4 className="text-sm font-semibold text-foreground">Publish Readiness</h4>
                <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {readiness.map((item) => (
                    <li
                      key={item.label}
                      className="flex items-center gap-2 text-xs text-muted-foreground"
                    >
                      <CheckCircle2
                        className={cn(
                          'h-4 w-4 shrink-0',
                          item.ready ? 'text-emerald-500' : 'text-muted-foreground/40'
                        )}
                      />
                      <span className={item.ready ? 'text-foreground' : ''}>{item.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              disabled={step === 1 || submitting}
              onClick={() => {
                setLocalError('');
                setStep((prev) => Math.max(1, prev - 1));
              }}
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>

            <div className="flex items-center gap-2">
              {step < 4 ? (
                <Button type="button" onClick={goNext}>
                  Next
                  <ArrowRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button type="submit" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : mode === 'create' ? (
                    'Create Draft'
                  ) : (
                    'Save Changes'
                  )}
                </Button>
              )}
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
