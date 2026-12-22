import { useEffect, useRef, useState } from 'react';
import { AtSign, Camera, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import {
  getMyProfileApi,
  updateMyProfileApi,
  uploadMyAvatarApi,
} from '@/api/profile.api';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'DA';

const formatDate = (value) => {
  if (!value) return 'Never';
  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export function ProfilePage() {
  const { user, updateUser } = useAuth();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    college: user?.college || '',
    githubUsername: user?.githubUsername || '',
  });
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    let active = true;
    getMyProfileApi()
      .then((response) => {
        if (!active) return;
        const freshUser = response.data.user;
        updateUser(freshUser);
        setForm({
          name: freshUser.name || '',
          bio: freshUser.bio || '',
          college: freshUser.college || '',
          githubUsername: freshUser.githubUsername || '',
        });
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [updateUser]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (statusMessage.text) setStatusMessage({ type: '', text: '' });
    if (fieldErrors[name]) setFieldErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const hasChanges =
    form.name !== (user?.name || '') ||
    form.bio !== (user?.bio || '') ||
    form.college !== (user?.college || '') ||
    form.githubUsername !== (user?.githubUsername || '');

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setStatusMessage({ type: '', text: '' });
    setFieldErrors({});

    try {
      const response = await updateMyProfileApi({
        name: form.name.trim(),
        bio: form.bio.trim(),
        college: form.college.trim(),
        githubUsername: form.githubUsername.trim().replace(/^@/, ''),
      });
      const updatedUser = response.data.user;
      updateUser(updatedUser);
      setForm({
        name: updatedUser.name || '',
        bio: updatedUser.bio || '',
        college: updatedUser.college || '',
        githubUsername: updatedUser.githubUsername || '',
      });
      setStatusMessage({ type: 'success', text: 'Profile updated successfully.' });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.message || 'Failed to update profile.',
      });
      const issues = err?.data?.errors;
      if (Array.isArray(issues)) {
        const mapped = {};
        for (const issue of issues) {
          const key = issue.field.replace(/^body\./, '');
          mapped[key] = issue.message;
        }
        setFieldErrors(mapped);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarSelected = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setStatusMessage({ type: '', text: '' });

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setStatusMessage({
        type: 'error',
        text: 'Please choose a jpg, jpeg, png, or webp image.',
      });
      return;
    }

    if (file.size > MAX_AVATAR_BYTES) {
      setStatusMessage({
        type: 'error',
        text: 'Avatar image must be 2MB or smaller.',
      });
      return;
    }

    setUploadingAvatar(true);
    try {
      const response = await uploadMyAvatarApi(file);
      updateUser(response.data.user);
      setStatusMessage({ type: 'success', text: 'Avatar updated successfully.' });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.message || 'Failed to upload avatar.',
      });
    } finally {
      setUploadingAvatar(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Profile Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your public hackathon profile, avatar, and account details.
        </p>
      </div>

      {statusMessage.text && (
        <div
          role={statusMessage.type === 'error' ? 'alert' : 'status'}
          className={
            statusMessage.type === 'error'
              ? 'rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive'
              : 'flex items-center gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-400'
          }
        >
          {statusMessage.type === 'success' && <CheckCircle2 className="h-4 w-4 shrink-0" />}
          <span>{statusMessage.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardHeader className="items-center text-center">
            <div className="relative">
              <Avatar
                src={user?.avatar?.url}
                alt={user?.name}
                fallback={getInitials(user?.name)}
                className="h-24 w-24 text-2xl"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingAvatar}
                aria-label="Upload profile avatar"
                className="absolute right-0 bottom-0 flex h-8 w-8 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-sm transition-colors hover:bg-accent disabled:opacity-50 cursor-pointer"
              >
                {uploadingAvatar ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Camera className="h-4 w-4" />
                )}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleAvatarSelected}
              />
            </div>

            <CardTitle className="pt-3 text-lg">{user?.name}</CardTitle>
            <CardDescription className="break-all">{user?.email}</CardDescription>

            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <Badge variant="default" className="capitalize">
                {user?.role}
              </Badge>
              <Badge variant={user?.isVerified ? 'success' : 'secondary'}>
                <ShieldCheck className="h-3 w-3" />
                {user?.isVerified ? 'Verified' : 'Unverified'}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="space-y-3 border-t border-border pt-4 text-xs text-muted-foreground">
            <p className="text-center">JPG, JPEG, PNG, or WebP · Max 2MB</p>
            <dl className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <dt>Member since</dt>
                <dd className="font-medium text-foreground">{formatDate(user?.createdAt)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt>Last login</dt>
                <dd className="font-medium text-foreground">{formatDate(user?.lastLoginAt)}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>
              These details appear on your team cards and hackathon submissions.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSave} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="profile-name">Full name</Label>
                  <Input
                    id="profile-name"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    maxLength={50}
                    required
                  />
                  {fieldErrors.name && (
                    <p className="text-xs text-destructive">{fieldErrors.name}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="profile-college">College / Organization</Label>
                  <Input
                    id="profile-college"
                    name="college"
                    placeholder="e.g. ABES Engineering College"
                    value={form.college}
                    onChange={handleChange}
                    maxLength={100}
                  />
                  {fieldErrors.college && (
                    <p className="text-xs text-destructive">{fieldErrors.college}</p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-github">GitHub username</Label>
                <div className="relative">
                  <AtSign className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="profile-github"
                    name="githubUsername"
                    placeholder="octocat"
                    value={form.githubUsername}
                    onChange={handleChange}
                    className="pl-9"
                    maxLength={39}
                  />
                </div>
                {fieldErrors.githubUsername && (
                  <p className="text-xs text-destructive">{fieldErrors.githubUsername}</p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="profile-bio">Bio</Label>
                  <span className="text-xs text-muted-foreground">{form.bio.length}/200</span>
                </div>
                <Textarea
                  id="profile-bio"
                  name="bio"
                  placeholder="Full-stack builder focused on AI tools and distributed systems."
                  value={form.bio}
                  onChange={handleChange}
                  maxLength={200}
                />
                {fieldErrors.bio && (
                  <p className="text-xs text-destructive">{fieldErrors.bio}</p>
                )}
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" disabled={saving || !hasChanges}>
                  {saving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    'Save changes'
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
