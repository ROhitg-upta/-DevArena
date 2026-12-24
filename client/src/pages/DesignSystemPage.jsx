import { useState } from 'react';
import {
  Activity,
  Award,
  Bell,
  Compass,
  FolderGit2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Trophy,
  Users,
} from 'lucide-react';
import { useTheme } from '@/context/ThemeContext';
import { useToast } from '@/context/ToastContext';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogBody,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { GlassPanel } from '@/components/ui/glass-panel';
import { GradientBorder } from '@/components/ui/gradient-border';
import { GridBackdrop } from '@/components/ui/grid-backdrop';
import { IconButton } from '@/components/ui/icon-button';
import { Input } from '@/components/ui/input';
import { HeroWordReveal, RotatingAccentPhrase } from '@/components/ui/kinetic-text';
import { KpiCard } from '@/components/ui/kpi-card';
import { Label } from '@/components/ui/label';
import { NoiseOverlay } from '@/components/ui/noise-overlay';
import { PageHeader } from '@/components/ui/page-header';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Progress } from '@/components/ui/progress';
import { SectionHeading } from '@/components/ui/section-heading';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { StatusPill } from '@/components/ui/status-pill';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const EMBER_SWATCHES = [
  ['ember-50', '#FFF3EE'],
  ['ember-200', '#FFC2AD'],
  ['ember-400', '#FF6B3D'],
  ['ember-500', '#E84A1A'],
  ['ember-600', '#C93812'],
  ['ember-700', '#A82E0F'],
  ['ember-950', '#2A0E06'],
];

const SURFACE_SWATCHES = [
  ['background', 'bg-background'],
  ['surface', 'bg-surface'],
  ['surface-elevated', 'bg-surface-elevated'],
  ['surface-inset', 'bg-surface-inset'],
  ['primary', 'bg-primary'],
  ['success', 'bg-success-solid'],
  ['warning', 'bg-warning-solid'],
  ['danger', 'bg-destructive-solid'],
  ['info', 'bg-info-solid'],
];

export function DesignSystemPage() {
  const { theme, setTheme, reducedMotion, setReducedMotion } = useTheme();
  const toast = useToast();
  const [checked, setChecked] = useState(true);
  const [switched, setSwitched] = useState(true);
  const [tabValue, setTabValue] = useState('overview');
  const [segValue, setSegValue] = useState('7d');
  const [selectValue, setSelectValue] = useState('hybrid');

  return (
    <div className="relative mx-auto flex max-w-6xl flex-col gap-12 px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        overline="Dev Only · Signal Arena"
        title="Design System"
        badge={<Badge variant="ember">Phase 1 Tokens</Badge>}
        description="Interactive verification sheet for every Signal Arena token, glass tier, kinetic type pattern, and UI primitive."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant={theme === 'light' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setTheme('light')}
            >
              Light
            </Button>
            <Button
              variant={theme === 'dark' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setTheme('dark')}
            >
              Dark
            </Button>
            <Button
              variant={theme === 'system' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setTheme('system')}
            >
              System
            </Button>
            <div className="ml-2 flex items-center gap-2 rounded-lg border border-hairline bg-card px-3 py-1.5">
              <Label htmlFor="ds-motion-toggle" className="text-xs">
                Reduce motion
              </Label>
              <Switch
                id="ds-motion-toggle"
                checked={reducedMotion}
                onCheckedChange={setReducedMotion}
              />
            </div>
          </div>
        }
      />

      {/* Typography & Kinetic Type */}
      <section className="space-y-6">
        <SectionHeading
          index="01"
          overline="Typography & Kinetic Motion"
          title="Signal Arena Type System"
          description="Space Grotesk for display headlines, Inter variable for crisp UI density, and JetBrains Mono with tabular numerals for timers, ranks, and invite codes."
        />
        <div className="relative overflow-hidden rounded-[20px] border border-hairline bg-card p-6 sm:p-10">
          <GridBackdrop />
          <NoiseOverlay />
          <div className="relative z-10 space-y-6">
            <HeroWordReveal
              text="Broadcast control room for builders."
              accentWord="builders"
              as="h2"
              className="text-[clamp(2rem,4.5vw,3.75rem)]"
            />
            <p className="font-display text-2xl font-semibold tracking-[-0.025em] text-foreground sm:text-3xl">
              Built for your{' '}
              <RotatingAccentPhrase
                phrases={['final leaderboard', 'live judging queue', 'verified submissions']}
              />
            </p>
            <p className="max-w-2xl text-base leading-[1.6] text-muted-foreground">
              Body copy uses Inter with optical sizing and readable line lengths capped below 72 characters.
            </p>
            <div className="flex flex-wrap gap-6 font-mono text-sm tabular-nums text-foreground">
              <span>CODE: ARENA-7K</span>
              <span>SCORE: 88.50 / 100</span>
              <span>DEADLINE: 04:18:22</span>
            </div>
          </div>
        </div>
      </section>

      {/* Color Tokens */}
      <section className="space-y-6">
        <SectionHeading
          index="02"
          overline="Color System"
          title="Signal Ember & Obsidian Neutrals"
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {EMBER_SWATCHES.map(([name, hex]) => (
            <div key={name} className="overflow-hidden rounded-xl border border-hairline bg-card">
              <div className="h-14 w-full" style={{ backgroundColor: hex }} />
              <div className="p-2.5">
                <p className="font-mono text-[11px] font-medium text-foreground">{name}</p>
                <p className="font-mono text-[11px] text-muted-foreground">{hex}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
          {SURFACE_SWATCHES.map(([name, bg]) => (
            <div key={name} className="overflow-hidden rounded-xl border border-hairline bg-card">
              <div className={`h-10 w-full ${bg}`} />
              <p className="truncate p-2 font-mono text-[10px] text-muted-foreground">{name}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Glass Tiers */}
      <section className="space-y-6">
        <SectionHeading
          index="03"
          overline="Material Surfaces"
          title="Three-Tier Glass System"
          description="Automatic opaque fallback is enabled for prefers-reduced-transparency and browsers without backdrop-filter."
        />
        <div className="relative grid grid-cols-1 gap-4 overflow-hidden rounded-[20px] border border-hairline bg-surface-inset p-6 md:grid-cols-3">
          <div className="pointer-events-none absolute -top-20 left-1/4 h-56 w-56 rounded-full bg-ember-500/20 blur-3xl" aria-hidden="true" />
          <div className="glass-nav relative z-10 rounded-xl border border-hairline p-5">
            <p className="font-mono text-xs text-primary">glass-nav</p>
            <p className="mt-1 text-sm text-foreground">Blur 24px · Saturate 160% · Inset highlight</p>
          </div>
          <GlassPanel className="relative z-10 p-5">
            <p className="font-mono text-xs text-primary">glass-panel</p>
            <p className="mt-1 text-sm text-foreground">Blur 20px · Saturate 140% · Radius 20px</p>
          </GlassPanel>
          <div className="relative z-10 flex items-center justify-center rounded-xl border border-dashed border-border-strong p-5">
            <span className="glass-chip px-4 py-2 font-mono text-xs text-foreground">
              glass-chip · 12px blur
            </span>
          </div>
        </div>
      </section>

      {/* Buttons & IconButtons */}
      <section className="space-y-6">
        <SectionHeading index="04" overline="Actions" title="Buttons & Feedback" />
        <Card>
          <CardContent className="flex flex-wrap items-center gap-3 p-6">
            <Button variant="primary" leftIcon={<Plus />}>
              Create Hackathon
            </Button>
            <Button variant="secondary" leftIcon={<Compass />}>
              Explore Events
            </Button>
            <Button variant="ghost">Ghost Action</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="destructive" leftIcon={<Trash2 />}>
              Delete
            </Button>
            <Button variant="primary" loading>
              Submitting
            </Button>
            <Button variant="secondary" disabled>
              Disabled
            </Button>
            <Tooltip>
              <TooltipTrigger asChild>
                <IconButton variant="secondary" aria-label="Notifications tooltip demo">
                  <Bell strokeWidth={1.75} />
                </IconButton>
              </TooltipTrigger>
              <TooltipContent>Tooltip with accessible trigger</TooltipContent>
            </Tooltip>
            <Button
              variant="outline"
              size="sm"
              onClick={() => toast.success('Submission saved cleanly.', 'Draft updated')}
            >
              Toast Success
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => toast.error('Deadline has passed.', 'Action blocked')}
            >
              Toast Error
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Badges, Status Pills, Avatars */}
      <section className="space-y-6">
        <SectionHeading index="05" overline="Status & Identity" title="Pills, Badges & Avatars" />
        <div className="flex flex-wrap items-center gap-3">
          <StatusPill status="live" />
          <StatusPill status="upcoming" />
          <StatusPill status="judging" />
          <StatusPill status="completed" />
          <StatusPill status="draft" />
          <Separator orientation="vertical" className="hidden h-5 sm:block" />
          <Badge variant="ember">Signal Ember</Badge>
          <Badge variant="success">Verified</Badge>
          <Badge variant="warning">Pending</Badge>
          <Badge variant="destructive">Disqualified</Badge>
          <Badge variant="info">Syncing</Badge>
          <Badge variant="mono">API V1</Badge>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Avatar fallback="RG" seed="rohit" online />
          <Avatar fallback="AK" seed="alex" />
          <Avatar fallback="JM" seed="judge" />
          <Avatar fallback="OP" seed="organizer" />
          <Avatar fallback="DV" seed="devarena" />
        </div>
      </section>

      {/* Form Controls */}
      <section className="space-y-6">
        <SectionHeading index="06" overline="Forms" title="Inputs, Select, Switch & Checkbox" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Card>
            <CardContent className="space-y-4 p-6">
              <Input
                label="Search events"
                placeholder="Search hackathons, themes, tags..."
                leftIcon={<Search strokeWidth={1.75} />}
                helperText="Supports instant filtering and keyboard navigation."
              />
              <Input
                label="Invite code"
                defaultValue="INVALID"
                error="Invite code must be exactly 6 uppercase characters."
              />
              <Textarea
                label="Project summary"
                placeholder="Describe what your team built..."
                helperText="Shown to judges on the scoring workspace."
              />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-5 p-6">
              <div className="space-y-1.5">
                <Label>Event mode</Label>
                <Select value={selectValue} onValueChange={setSelectValue}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose mode" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="online">Online</SelectItem>
                    <SelectItem value="offline">In-person</SelectItem>
                    <SelectItem value="hybrid">Hybrid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center justify-between gap-4 rounded-lg border border-hairline bg-surface-inset p-3.5">
                <div>
                  <Label htmlFor="ds-switch">Pin announcement</Label>
                  <p className="text-xs text-muted-foreground">Display above the feed for everyone.</p>
                </div>
                <Switch id="ds-switch" checked={switched} onCheckedChange={setSwitched} />
              </div>
              <label className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground">
                <Checkbox checked={checked} onCheckedChange={(v) => setChecked(Boolean(v))} />
                <span>Lock rubric once judging begins</span>
              </label>
              <div className="space-y-2">
                <div className="flex justify-between font-mono text-xs text-muted-foreground tabular-nums">
                  <span>Submission completeness</span>
                  <span>74%</span>
                </div>
                <Progress value={74} />
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Tabs, Dialog, Popover */}
      <section className="space-y-6">
        <SectionHeading index="07" overline="Navigation & Overlays" title="Tabs, Dialog & Popover" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardContent className="space-y-6 p-6">
              <Tabs variant="underline" value={tabValue} onValueChange={setTabValue}>
                <TabsList>
                  <TabsTrigger value="overview" active={tabValue === 'overview'}>
                    Overview
                  </TabsTrigger>
                  <TabsTrigger value="rules" active={tabValue === 'rules'}>
                    Rules
                  </TabsTrigger>
                  <TabsTrigger value="prizes" active={tabValue === 'prizes'}>
                    Prizes
                  </TabsTrigger>
                </TabsList>
                <TabsContent value="overview" className="text-sm text-muted-foreground">
                  Underline indicator animates smoothly via layoutId spring physics.
                </TabsContent>
                <TabsContent value="rules" className="text-sm text-muted-foreground">
                  Submission deadlines and team limits enforced server-side.
                </TabsContent>
                <TabsContent value="prizes" className="text-sm text-muted-foreground">
                  Track winners publish automatically after organizer review.
                </TabsContent>
              </Tabs>

              <Tabs variant="segmented" value={segValue} onValueChange={setSegValue}>
                <TabsList>
                  <TabsTrigger value="7d" active={segValue === '7d'}>
                    7D
                  </TabsTrigger>
                  <TabsTrigger value="30d" active={segValue === '30d'}>
                    30D
                  </TabsTrigger>
                  <TabsTrigger value="all" active={segValue === 'all'}>
                    All
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="flex flex-wrap items-center gap-3 p-6">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="secondary">Open Glass Dialog</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader glass>
                    <DialogTitle>Confirm publication</DialogTitle>
                    <DialogDescription>
                      Published hackathons become immediately visible on the public directory.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogBody className="text-sm text-muted-foreground">
                    Ensure banner media, dates, and scoring rules are finalized before proceeding.
                  </DialogBody>
                  <DialogFooter>
                    <Button variant="ghost">Cancel</Button>
                    <Button variant="primary">Publish Event</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline">Open Popover</Button>
                </PopoverTrigger>
                <PopoverContent glass>
                  <p className="font-display text-sm font-semibold text-foreground">Quick Status</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Glass popover with accessible focus return and crisp hairline border.
                  </p>
                </PopoverContent>
              </Popover>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* KPI Cards, Cards, Skeletons, EmptyState */}
      <section className="space-y-6">
        <SectionHeading index="08" overline="Data Display" title="KPIs, Cards & States" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard label="Prize Pool" value="$25,000" delta="+18%" icon={Trophy} accent />
          <KpiCard label="Active Teams" value="142" sublabel="Across 6 tracks" icon={Users} />
          <KpiCard label="Submissions" value="98" delta="69%" deltaTone="neutral" icon={FolderGit2} />
          <KpiCard label="Judges Ready" value="16" sublabel="All assigned" icon={Award} />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <GradientBorder innerClassName="p-6 space-y-3">
            <div className="flex items-center gap-2 text-primary">
              <Sparkles className="h-4 w-4" strokeWidth={1.75} />
              <span className="font-overline">Gradient Border Frame</span>
            </div>
            <h3 className="font-display text-xl font-semibold text-foreground">
              Featured Arena Container
            </h3>
            <p className="text-sm text-muted-foreground">
              Subtle 1px ember-to-hairline frame for flagship spotlights without rainbow glow.
            </p>
          </GradientBorder>

          <Card variant="interactive">
            <CardHeader>
              <CardTitle>Interactive Card</CardTitle>
              <CardDescription>Lifts subtly by 2px with border strengthening on hover.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </CardContent>
            <CardFooter className="justify-between text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 font-mono">
                <Activity className="h-3.5 w-3.5" />
                Shimmer honors reduced-motion
              </span>
            </CardFooter>
          </Card>
        </div>

        <EmptyState
          icon={Compass}
          title="No matching hackathons"
          description="Try broadening your filters or check back when organizers publish new arenas."
          actionLabel="Reset filters"
          onAction={() => toast.info('Filters reset.')}
        />
      </section>
    </div>
  );
}
