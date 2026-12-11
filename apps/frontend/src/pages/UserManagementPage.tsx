import {
  useEffect,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserRound,
  UserRoundCheck,
  UserRoundX,
  X,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import {
  apiClient,
  getApiErrorMessage,
  type ApiSuccessResponse,
} from '@/lib/api';
import { useAuthStore } from '@/store/authStore';

type UserRole =
  | 'user'
  | 'partner'
  | 'admin'
  | 'hotel_partner'
  | 'transport_partner'
  | 'travel_agent'
  | 'customer_support'
  | 'content_manager';

interface ManagedUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
  avatarUrl?: string | null;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasMore: boolean;
}

interface ListPayload {
  items: ManagedUser[];
}

interface ListResponse extends ApiSuccessResponse<ListPayload> {
  meta?: {
    pagination?: Pagination;
  };
}

type SortField = 'name' | 'email' | 'role' | 'createdAt' | 'isActive';
type SortPreset =
  | 'name-asc'
  | 'name-desc'
  | 'email-asc'
  | 'email-desc'
  | 'role-asc'
  | 'role-desc'
  | 'newest'
  | 'oldest'
  | 'status-asc'
  | 'status-desc';

const roles: UserRole[] = [
  'user',
  'partner',
  'admin',
  'hotel_partner',
  'transport_partner',
  'travel_agent',
  'customer_support',
  'content_manager',
];

const roleLabel = (role: UserRole) => role.replaceAll('_', ' ');

const roleBadgeClass = (role: UserRole) =>
  ({
    admin: 'border-charcoal-700 bg-charcoal-800 text-cream-50',
    user: 'border-gold-400 bg-gold-400/25 text-charcoal-900',
    partner: 'border-sky-200 bg-sky-100 text-sky-900',
    hotel_partner: 'border-teal-200 bg-teal-100 text-teal-900',
    transport_partner: 'border-violet-200 bg-violet-100 text-violet-900',
    travel_agent: 'border-indigo-200 bg-indigo-100 text-indigo-900',
    customer_support: 'border-orange-200 bg-orange-100 text-orange-900',
    content_manager: 'border-rose-200 bg-rose-100 text-rose-900',
  })[role];

const dateLabel = (date: string) =>
  new Date(date).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

function Dialog({
  title,
  children,
  onClose,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-900/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-dialog-title"
        onKeyDown={(event) => {
          if (event.key === 'Escape') onClose();
        }}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-card shadow-2xl"
      >
        <header className="sticky top-0 flex items-center justify-between border-b border-border bg-card px-5 py-4">
          <h2
            id="user-dialog-title"
            className="text-lg font-bold text-charcoal-900"
          >
            {title}
          </h2>
          <Button
            variant="ghost"
            size="sm"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </Button>
        </header>
        <div className="p-5">{children}</div>
      </section>
    </div>
  );
}

export function UserManagementPage() {
  const currentUser = useAuthStore((state) => state.user);

  const [users, setUsers] = useState<ManagedUser[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [sortBy, setSortBy] = useState<SortField>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [dialog, setDialog] = useState<'create' | 'edit' | 'details' | null>(
    null
  );
  const [selected, setSelected] = useState<ManagedUser | null>(null);
  const [confirmDeleteUser, setConfirmDeleteUser] =
    useState<ManagedUser | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'user' as UserRole,
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setLoadError(null);

    apiClient
      .get<ListPayload>('/admin/users', {
        params: {
          search: search || undefined,
          role: role || undefined,
          status: status || undefined,
          sortBy,
          sortOrder,
          page,
          limit,
        },
        signal: controller.signal,
      })
      .then((response) => {
        const payload = response.data as unknown as ListResponse;
        setUsers(payload.data.items);
        setPagination(payload.meta?.pagination ?? null);
      })
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setLoadError(getApiErrorMessage(error, 'Could not load users.'));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [search, role, status, sortBy, sortOrder, page, limit, refresh]);

  const changeFilter =
    (setter: (value: string) => void) =>
    (event: ChangeEvent<HTMLSelectElement>) => {
      setter(event.target.value);
      setPage(1);
    };

  const sortPreset: SortPreset = (() => {
    if (sortBy === 'createdAt') {
      return sortOrder === 'asc' ? 'oldest' : 'newest';
    }

    if (sortBy === 'isActive') {
      return sortOrder === 'asc' ? 'status-asc' : 'status-desc';
    }

    return `${sortBy}-${sortOrder}` as SortPreset;
  })();

  const applySort = (value: SortPreset) => {
    const sortOptions: Record<SortPreset, [SortField, 'asc' | 'desc']> = {
      'name-asc': ['name', 'asc'],
      'name-desc': ['name', 'desc'],
      'email-asc': ['email', 'asc'],
      'email-desc': ['email', 'desc'],
      'role-asc': ['role', 'asc'],
      'role-desc': ['role', 'desc'],
      newest: ['createdAt', 'desc'],
      oldest: ['createdAt', 'asc'],
      'status-asc': ['isActive', 'asc'],
      'status-desc': ['isActive', 'desc'],
    };

    const [field, direction] = sortOptions[value];
    setSortBy(field);
    setSortOrder(direction);
    setPage(1);
  };

  const sort = (field: SortField) => {
    if (sortBy === field) {
      setSortOrder((current) => (current === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder(field === 'createdAt' ? 'desc' : 'asc');
    }
    setPage(1);
  };

  const openCreate = () => {
    setForm({ name: '', email: '', password: '', role: 'user' });
    setFormError(null);
    setSelected(null);
    setDialog('create');
  };

  const openEdit = (user: ManagedUser) => {
    setForm({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
    });
    setSelected(user);
    setFormError(null);
    setDialog('edit');
  };

  const openDetails = async (user: ManagedUser) => {
    setSelected(user);
    setDialog('details');
    setDetailsLoading(true);
    setActionError(null);

    try {
      const response = await apiClient.get<
        ApiSuccessResponse<{ user: ManagedUser }>
      >(`/admin/users/${user.id}`);
      setSelected(response.data.data.user);
    } catch (error) {
      setActionError(
        getApiErrorMessage(error, 'Unable to load user details.')
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const submitForm = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setFormError(null);
    setNotice(null);

    try {
      if (dialog === 'create') {
        await apiClient.post('/admin/users', form);
        setNotice('User created successfully.');
      } else if (selected) {
        await apiClient.patch(`/admin/users/${selected.id}`, {
          name: form.name,
          email: form.email,
          role: form.role,
        });
        setNotice('User updated successfully.');
      }

      setDialog(null);
      setRefresh((current) => current + 1);
    } catch (error) {
      setFormError(getApiErrorMessage(error, 'Unable to save this user.'));
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (user: ManagedUser) => {
    const verb = user.isActive ? 'deactivate' : 'activate';

    if (
      user.isActive &&
      !window.confirm(
        `Deactivate ${user.name}? They will no longer be able to sign in.`
      )
    ) {
      return;
    }

    setBusyId(user.id);
    setActionError(null);
    setNotice(null);

    try {
      await apiClient.patch(`/admin/users/${user.id}/status`, {
        isActive: !user.isActive,
      });
      setNotice(
        `User ${user.isActive ? 'deactivated' : 'activated'} successfully.`
      );
      setRefresh((current) => current + 1);
    } catch (error) {
      setActionError(
        getApiErrorMessage(error, `Unable to ${verb} this account.`)
      );
    } finally {
      setBusyId(null);
    }
  };

  const deleteUser = async () => {
    if (!confirmDeleteUser) return;
    const user = confirmDeleteUser;

    setBusyId(user.id);
    setActionError(null);
    setNotice(null);

    try {
      await apiClient.delete(`/admin/users/${user.id}`);
      setConfirmDeleteUser(null);
      setNotice('User deleted successfully.');

      if (users.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        setRefresh((current) => current + 1);
      }
    } catch (error) {
      setActionError(
        getApiErrorMessage(error, 'Unable to delete this user.')
      );
    } finally {
      setBusyId(null);
    }
  };

  const SortHeading = ({
    field,
    children,
  }: {
    field: SortField;
    children: string;
  }) => (
    <button
      type="button"
      onClick={() => sort(field)}
      className="inline-flex items-center gap-1.5 text-left font-semibold text-charcoal-800 hover:text-gold-600"
      aria-label={`Sort by ${children}`}
    >
      {children}
      {sortBy === field &&
        (sortOrder === 'asc' ? (
          <ArrowUp className="h-3.5 w-3.5" />
        ) : (
          <ArrowDown className="h-3.5 w-3.5" />
        ))}
    </button>
  );

  const Actions = ({ user }: { user: ManagedUser }) => (
    <div className="flex items-center gap-1">
      <Button
        variant="ghost"
        size="sm"
        aria-label={`View ${user.name}`}
        onClick={() => void openDetails(user)}
      >
        <Eye className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        aria-label={`Edit ${user.name}`}
        onClick={() => openEdit(user)}
      >
        <Pencil className="h-4 w-4" />
      </Button>
      {user.isActive ? (
        <Button
          variant="outline"
          size="sm"
          disabled={busyId === user.id || user.id === currentUser?.id}
          aria-label={`Deactivate ${user.name}`}
          title={
            user.id === currentUser?.id
              ? 'You cannot deactivate your own account'
              : undefined
          }
          onClick={() => void toggleStatus(user)}
        >
          {busyId === user.id ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <UserRoundX className="h-4 w-4" />
              <span>Deactivate</span>
            </>
          )}
        </Button>
      ) : (
        <Button
          variant="outline"
          size="sm"
          disabled={busyId === user.id || user.id === currentUser?.id}
          aria-label={`Activate ${user.name}`}
          title={
            user.id === currentUser?.id
              ? 'You cannot activate your own account'
              : undefined
          }
          onClick={() => void toggleStatus(user)}
        >
          {busyId === user.id ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              <UserRoundCheck className="h-4 w-4" />
              <span>Activate</span>
            </>
          )}
        </Button>
      )}
      <Button
        variant="ghost"
        size="sm"
        disabled={busyId === user.id || user.id === currentUser?.id}
        aria-label={`Delete ${user.name}`}
        title={
          user.id === currentUser?.id
            ? 'You cannot delete your own account'
            : undefined
        }
        className="text-destructive hover:bg-destructive/10"
        onClick={() => {
          setConfirmDeleteUser(user);
          setActionError(null);
        }}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-gold-600">
            Administration
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-charcoal-900 sm:text-4xl">
            User management
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Search, review, and manage TripMate accounts.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add user
        </Button>
      </div>

      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
        >
          <span>{notice}</span>
          <button
            type="button"
            aria-label="Dismiss success message"
            onClick={() => setNotice(null)}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {actionError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {actionError}
        </div>
      )}

      <Card>
        <CardContent className="space-y-5 p-4 sm:p-5">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1fr)_160px_150px_200px_auto]">
            <div className="relative">
              <label htmlFor="user-search" className="sr-only">
                Search by name or email
              </label>
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="user-search"
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search name or email"
                className={search ? 'pl-9 pr-10' : 'pl-9'}
              />
              {search && (
                <button
                  type="button"
                  aria-label="Clear search"
                  title="Clear search"
                  onClick={() => {
                    setSearch('');
                    setPage(1);
                  }}
                  className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-cream-200 hover:text-charcoal-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
              Role
              <select
                aria-label="Filter by role"
                value={role}
                onChange={changeFilter(setRole)}
                className="h-10 rounded-lg border border-input bg-card px-3 text-sm font-normal text-foreground"
              >
                <option value="">All roles</option>
                {roles.map((value) => (
                  <option key={value} value={value}>
                    {roleLabel(value)}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
              Status
              <select
                aria-label="Filter by account status"
                value={status}
                onChange={changeFilter(setStatus)}
                className="h-10 rounded-lg border border-input bg-card px-3 text-sm font-normal text-foreground"
              >
                <option value="">All statuses</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </label>

            <label className="grid gap-1 text-xs font-semibold text-muted-foreground">
              Sort by
              <select
                aria-label="Sort users"
                value={sortPreset}
                onChange={(event) =>
                  applySort(event.target.value as SortPreset)
                }
                className="h-10 rounded-lg border border-input bg-card px-3 text-sm font-normal text-foreground"
              >
                <option value="name-asc">Name (A–Z)</option>
                <option value="name-desc">Name (Z–A)</option>
                <option value="email-asc">Email (A–Z)</option>
                <option value="email-desc">Email (Z–A)</option>
                <option value="role-asc">Role (A–Z)</option>
                <option value="role-desc">Role (Z–A)</option>
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="status-asc">Status (Inactive first)</option>
                <option value="status-desc">Status (Active first)</option>
              </select>
            </label>

            <Button
              variant="outline"
              aria-label="Refresh users"
              disabled={loading}
              onClick={() => setRefresh((current) => current + 1)}
            >
              <RefreshCw
                className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
              />
              Refresh
            </Button>
          </div>

          <div className="flex items-center justify-between rounded-lg bg-cream-100 px-4 py-3">
            <span className="text-sm font-medium text-muted-foreground">
              Total users
            </span>
            <span
              className="text-lg font-bold text-charcoal-900"
              aria-live="polite"
            >
              {loading ? (
                <span
                  className="inline-block h-5 w-10 animate-pulse rounded bg-cream-200"
                  aria-label="Loading total users"
                />
              ) : loadError ? (
                '—'
              ) : (
                (pagination?.total ?? 0).toLocaleString()
              )}
            </span>
          </div>

          {loadError ? (
            <div
              role="alert"
              className="flex flex-col items-center gap-3 py-12 text-center"
            >
              <UserRound className="h-9 w-9 text-gold-600" />
              <h2 className="font-semibold">Users could not be loaded</h2>
              <p className="text-sm text-muted-foreground">{loadError}</p>
              <Button
                variant="outline"
                onClick={() => setRefresh((current) => current + 1)}
              >
                Try again
              </Button>
            </div>
          ) : loading ? (
            <div className="space-y-3" aria-label="Loading users">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="h-14 animate-pulse rounded-lg bg-cream-100"
                />
              ))}
            </div>
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center gap-2 py-14 text-center">
              <UserRound className="h-10 w-10 text-gold-600" />
              <h2 className="font-semibold text-charcoal-900">
                {pagination?.total === 0
                  ? 'No users found'
                  : 'No users on this page'}
              </h2>
              <p className="text-sm text-muted-foreground">
                {search || role || status
                  ? 'Try changing your search or filters.'
                  : 'Add a user to get started.'}
              </p>
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full min-w-[820px] text-sm">
                  <thead>
                    <tr className="border-b border-border text-xs text-muted-foreground">
                      <th className="px-3 py-3 text-left">
                        <SortHeading field="name">User</SortHeading>
                      </th>
                      <th className="px-3 py-3 text-left">
                        <SortHeading field="email">Email</SortHeading>
                      </th>
                      <th className="px-3 py-3 text-left">
                        <SortHeading field="role">Role</SortHeading>
                      </th>
                      <th className="px-3 py-3 text-left">
                        <SortHeading field="createdAt">Registered</SortHeading>
                      </th>
                      <th className="px-3 py-3 text-left">
                        <SortHeading field="isActive">Status</SortHeading>
                      </th>
                      <th className="px-3 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {users.map((user) => (
                      <tr
                        key={user.id}
                        className="hover:bg-cream-100/60"
                      >
                        <td className="px-3 py-3">
                          <span className="font-semibold text-charcoal-900">
                            {user.name}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-muted-foreground">
                          {user.email}
                        </td>
                        <td className="px-3 py-3">
                          <Badge
                            className={`${roleBadgeClass(user.role)} capitalize`}
                          >
                            {roleLabel(user.role)}
                          </Badge>
                        </td>
                        <td className="px-3 py-3 text-muted-foreground">
                          {dateLabel(user.createdAt)}
                        </td>
                        <td className="px-3 py-3">
                          <Badge
                            className={
                              user.isActive
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-cream-200 text-charcoal-700'
                            }
                          >
                            {user.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex justify-end">
                            <Actions user={user} />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="space-y-3 md:hidden">
                {users.map((user) => (
                  <article
                    key={user.id}
                    className="rounded-xl border border-border bg-cream-50 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-semibold text-charcoal-900">
                          {user.name}
                        </p>
                        <p className="truncate text-sm text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                      <Badge
                        className={
                          user.isActive
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-cream-200 text-charcoal-700'
                        }
                      >
                        {user.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      <Badge
                        className={`${roleBadgeClass(user.role)} capitalize`}
                      >
                        {roleLabel(user.role)}
                      </Badge>
                      <span>Registered {dateLabel(user.createdAt)}</span>
                    </div>
                    <div className="mt-2 border-t border-border pt-2">
                      <Actions user={user} />
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}

          <footer className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>
                {pagination
                  ? `${pagination.total ? (page - 1) * limit + 1 : 0}–${Math.min(
                      page * limit,
                      pagination.total
                    )} of ${pagination.total} users`
                  : '—'}
              </span>
              <label className="ml-2 flex items-center gap-2">
                Rows
                <select
                  aria-label="Rows per page"
                  value={limit}
                  onChange={(event) => {
                    setLimit(Number(event.target.value));
                    setPage(1);
                  }}
                  className="h-8 rounded-md border border-input bg-card px-2 text-sm text-foreground"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                </select>
              </label>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1 || loading}
                onClick={() => setPage((current) => current - 1)}
              >
                Previous
              </Button>
              <span className="px-2 text-sm text-muted-foreground">
                Page {page}
                {pagination?.totalPages ? ` of ${pagination.totalPages}` : ''}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={!pagination?.hasMore || loading}
                onClick={() => setPage((current) => current + 1)}
              >
                Next
              </Button>
            </div>
          </footer>
        </CardContent>
      </Card>

      {dialog === 'create' || dialog === 'edit' ? (
        <Dialog
          title={dialog === 'create' ? 'Create user' : 'Edit user'}
          onClose={() => setDialog(null)}
        >
          <form
            onSubmit={(event) => void submitForm(event)}
            className="space-y-4"
          >
            <label className="grid gap-1.5 text-sm font-medium">
              Full name
              <Input
                required
                minLength={2}
                maxLength={80}
                autoComplete="name"
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
              />
            </label>

            <label className="grid gap-1.5 text-sm font-medium">
              Email address
              <Input
                required
                type="email"
                maxLength={254}
                autoComplete="email"
                value={form.email}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    email: event.target.value,
                  }))
                }
              />
            </label>

            {dialog === 'create' && (
              <label className="grid gap-1.5 text-sm font-medium">
                Temporary password
                <Input
                  required
                  type="password"
                  minLength={8}
                  maxLength={128}
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      password: event.target.value,
                    }))
                  }
                />
                <span className="text-xs font-normal text-muted-foreground">
                  At least 8 characters.
                </span>
              </label>
            )}

            <label className="grid gap-1.5 text-sm font-medium">
              Role
              <select
                value={form.role}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    role: event.target.value as UserRole,
                  }))
                }
                className="h-10 rounded-lg border border-input bg-card px-3 text-sm"
              >
                {roles.map((value) => (
                  <option key={value} value={value}>
                    {roleLabel(value)}
                  </option>
                ))}
              </select>
            </label>

            {formError && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
              >
                {formError}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialog(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                {dialog === 'create' ? 'Create user' : 'Save changes'}
              </Button>
            </div>
          </form>
        </Dialog>
      ) : null}

      {dialog === 'details' && selected ? (
        <Dialog title="User details" onClose={() => setDialog(null)}>
          <div aria-live="polite">
            {detailsLoading ? (
              <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading details…
              </div>
            ) : actionError ? (
              <p role="alert" className="text-sm text-destructive">
                {actionError}
              </p>
            ) : (
              <dl className="grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Name
                  </dt>
                  <dd className="mt-1 font-semibold">{selected.name}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Email
                  </dt>
                  <dd className="mt-1 break-all">{selected.email}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Role
                  </dt>
                  <dd className="mt-1 capitalize">
                    {roleLabel(selected.role)}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Account status
                  </dt>
                  <dd className="mt-1">
                    {selected.isActive ? 'Active' : 'Inactive'}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Registration date
                  </dt>
                  <dd className="mt-1">{dateLabel(selected.createdAt)}</dd>
                </div>
                {selected.updatedAt && (
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Last updated
                    </dt>
                    <dd className="mt-1">{dateLabel(selected.updatedAt)}</dd>
                  </div>
                )}
              </dl>
            )}
          </div>
          <div className="mt-6 flex justify-end">
            <Button variant="outline" onClick={() => setDialog(null)}>
              Close
            </Button>
          </div>
        </Dialog>
      ) : null}

      {confirmDeleteUser && (
        <Dialog
          title="Delete user?"
          onClose={() => {
            if (busyId !== confirmDeleteUser.id) setConfirmDeleteUser(null);
          }}
        >
          <p className="text-sm leading-6 text-muted-foreground">
            Are you sure you want to delete{' '}
            <span className="font-semibold text-charcoal-900">
              {confirmDeleteUser.name}
            </span>{' '}
            ({confirmDeleteUser.email})? This action cannot be undone.
          </p>
          {actionError && (
            <p
              role="alert"
              className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800"
            >
              {actionError}
            </p>
          )}
          <div className="mt-6 flex justify-end gap-2">
            <Button
              variant="outline"
              disabled={busyId === confirmDeleteUser.id}
              onClick={() => setConfirmDeleteUser(null)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={busyId === confirmDeleteUser.id}
              onClick={() => void deleteUser()}
            >
              {busyId === confirmDeleteUser.id && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              {busyId === confirmDeleteUser.id ? 'Deleting…' : 'Confirm Delete'}
            </Button>
          </div>
        </Dialog>
      )}
    </div>
  );
}