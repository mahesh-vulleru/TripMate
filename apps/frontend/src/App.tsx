import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';
import { AdminLayout } from '@/layouts/AdminLayout';
import { ContentManagerLayout } from '@/layouts/ContentManagerLayout';
import { PartnerLayout } from '@/layouts/PartnerLayout';
import { PublicLayout } from '@/layouts/PublicLayout';
import { UserLayout } from '@/layouts/UserLayout';
import { HomePage } from '@/pages/HomePage';
import { DashboardOverviewPage } from '@/pages/DashboardOverviewPage';
import { TravelerTripsPage } from '@/pages/TravelerTripsPage';
import { TravelerCalendarPage } from '@/pages/TravelerCalendarPage';
import { DestinationDetailPage } from '@/pages/DestinationDetailPage';
import { ExplorePage } from '@/pages/ExplorePage';
import { PackagesPage } from '@/pages/PackagesPage';
import { PackageDetailPage } from '@/pages/PackageDetailPage';
import { LoginPage } from '@/pages/LoginPage';
import { MyTripsPage } from '@/pages/MyTripsPage';
import { AdminOverviewPage } from '@/pages/AdminOverviewPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { SavedDestinationsPage } from '@/pages/SavedDestinationsPage';
import { RoleDashboardPage } from '@/pages/RoleDashboardPage';
import { UnauthorizedPage } from '@/pages/UnauthorizedPage';
import { UserManagementPage } from '@/pages/UserManagementPage';
import { useAuthStore } from '@/store/authStore';

export function App() {
  const initialize = useAuthStore((state) => state.initialize);

  useEffect(() => {
    void initialize();
  }, [initialize]);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/explore/:slug" element={<DestinationDetailPage />} />
          <Route path="/packages" element={<PackagesPage />} />
          <Route path="/packages/:slug" element={<PackageDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['user', 'admin']} />}>
          <Route element={<UserLayout />}>
            <Route
              path="/dashboard"
              element={<DashboardOverviewPage />}
            />
            <Route path="/my-trips" element={<MyTripsPage />} />
            <Route path="/dashboard/calendar" element={<TravelerCalendarPage />} />
            <Route
              path="/dashboard/trips/upcoming"
              element={<TravelerTripsPage status="upcoming" />}
            />
            <Route
              path="/dashboard/trips/past"
              element={<TravelerTripsPage status="completed" />}
            />
            <Route path="/dashboard/saved" element={<SavedDestinationsPage />} />
          </Route>
        </Route>

        <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
          <Route element={<AdminLayout />}>
            <Route
              path="/admin"
              element={<AdminOverviewPage />}
            />
            <Route path="/admin/users" element={<UserManagementPage />} />
          </Route>
        </Route>

        <Route
          element={
            <ProtectedRoute
              allowedRoles={['hotel_partner', 'partner', 'admin']}
            />
          }
        >
          <Route element={<PartnerLayout />}>
            <Route
              path="/partner/hotel"
              element={
                <RoleDashboardPage
                  title="Hotel Partner Dashboard"
                  description="Manage properties, room inventory, reservations, and revenue summaries."
                  roleKey="hotel_partner"
                />
              }
            />
            <Route
              path="/partner"
              element={<Navigate to="/partner/hotel" replace />}
            />
          </Route>
        </Route>

        <Route
          element={
            <ProtectedRoute allowedRoles={['transport_partner', 'admin']} />
          }
        >
          <Route element={<PartnerLayout />}>
            <Route
              path="/partner/transport"
              element={
                <RoleDashboardPage
                  title="Transport Partner Dashboard"
                  description="Manage fleet vehicles, drivers, schedules, and transport bookings."
                  roleKey="transport_partner"
                />
              }
            />
          </Route>
        </Route>

        <Route
          element={<ProtectedRoute allowedRoles={['travel_agent', 'admin']} />}
        >
          <Route element={<PartnerLayout />}>
            <Route
              path="/agent"
              element={
                <RoleDashboardPage
                  title="Travel Agent Dashboard"
                  description="Manage customers, curated travel packages, itineraries, and reservations."
                  roleKey="travel_agent"
                />
              }
            />
          </Route>
        </Route>

        <Route
          element={
            <ProtectedRoute allowedRoles={['customer_support', 'admin']} />
          }
        >
          <Route element={<PartnerLayout />}>
            <Route
              path="/support"
              element={
                <RoleDashboardPage
                  title="Customer Support Dashboard"
                  description="Manage support tickets, customer conversations, refunds, and complaints."
                  roleKey="customer_support"
                />
              }
            />
          </Route>
        </Route>

        <Route
          element={
            <ProtectedRoute allowedRoles={['content_manager', 'admin']} />
          }
        >
          <Route element={<ContentManagerLayout />}>
            <Route
              path="/content"
              element={
                <RoleDashboardPage
                  title="Content Manager Dashboard"
                  description="Manage destination content, blog articles, media assets, and publishing schedules."
                  roleKey="content_manager"
                />
              }
            />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
