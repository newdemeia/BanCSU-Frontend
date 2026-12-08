
<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'

import {
  House,
  History,
  ScanQrCode,
  HandCoins,
  UserRound,
  LayoutDashboard,
  Building2,
  ChartNoAxesCombined,
  ClipboardCheck,
  UsersRound,
  Settings,
  ScrollText,
  Sun,
  Moon,
  LogOut,
} from 'lucide-vue-next'

import { useBankStore } from '@/stores/bank'

const bank = useBankStore()
const route = useRoute()
const router = useRouter()

// Theme preference
const dark = ref(localStorage.getItem('bancsu-theme') !== 'light')

watch(
  dark,
  (isDark) => {
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light'
    localStorage.setItem('bancsu-theme', isDark ? 'dark' : 'light')
  },
  { immediate: true },
)

// Authentication pages
const isAuth = computed(() =>
  ['/', '/login', '/admin/login', '/register'].includes(route.path),
)

// Admin navigation
const adminLinks = [
  { label: 'Overview', path: '/admin', icon: LayoutDashboard },
  { label: 'Organizations', path: '/admin/organizations', icon: Building2 },
  { label: 'Loan Management', path: '/admin/loans', icon: HandCoins },
  { label: 'Approval Queues', path: '/admin/queues', icon: ClipboardCheck },
  { label: 'Deposit Transactions', path: '/admin/deposits', icon: HandCoins },
  { label: 'Reports & Analytics', path: '/admin/reports', icon: ChartNoAxesCombined },
  { label: 'Users & Roles', path: '/admin/users', icon: UsersRound },
  { label: 'System Settings', path: '/admin/settings', icon: Settings },
  { label: 'Audit Log', path: '/admin/audit', icon: ScrollText },
]

// Member and organization navigation
const memberLinks = [
  { label: 'Home', path: '/home', icon: House },
  { label: 'History', path: '/history', icon: History },
  { label: 'QR Scan', path: '/scan-qr', icon: ScanQrCode },
  { label: 'Loan', path: '/loan', icon: HandCoins },
  { label: 'Profile', path: '/profile', icon: UserRound },
]

const links = computed(() => bank.isAdmin ? adminLinks : memberLinks)
const mobileLinks = memberLinks

// Manual sign out
function logout() {
  bank.logout()
  router.push('/')
}
</script>

<template>
  <div
    class="app-shell"
    :class="{
      'auth-shell': isAuth,
      'admin-shell': bank.isAdmin,
    }"
  >
    <div v-if="isAuth" class="auth-wrap">
      <RouterView />
    </div>

    <template v-else>
      <aside class="sidebar">
        <RouterLink to="/home" class="brand">
          <img
            src="/BanCSULogo.png"
            alt="BanCSU logo"
            class="brand-logo"
          />
          <span>BanCSU</span>
        </RouterLink>

        <div class="side-caption">
          {{ bank.isAdmin ? 'ADMIN' : 'BANKING MENU' }}
        </div>

        <RouterLink
          v-for="item in links"
          :key="item.path"
          :to="item.path"
          class="nav-link"
          :class="{
            active:
              route.path === item.path ||
              (item.path === '/scan-qr' && route.path === '/qr'),
          }"
        >
          <component
            :is="item.icon"
            class="nav-icon"
            :size="20"
            :stroke-width="1.8"
          />
          <span>{{ item.label }}</span>
        </RouterLink>

        <div class="sidebar-bottom">
          <div class="user-mini">
            <span class="avatar">
              {{ bank.currentUser?.fullName?.slice(0, 1) || 'B' }}
            </span>

            <div>
              <strong>{{ bank.currentUser?.fullName }}</strong>
              <small>
                {{
                  bank.isAdmin
                    ? 'Administrator'
                    : bank.isOrganization
                      ? 'Organization'
                      : 'BanCSU Member'
                }}
              </small>
            </div>
          </div>

          <button class="nav-link logout" type="button" @click="logout">
            <LogOut :size="20" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <main class="main-area">
        <header class="topbar">
          <RouterLink v-if="!bank.isAdmin" to="/home" class="mobile-brand">
            <img
              src="/BanCSULogo.png"
              alt="BanCSU logo"
              class="brand-logo"
            />
            <span>BanCSU</span>
          </RouterLink>

          <div class="topbar-title">
            <span class="eyebrow">
              {{
                bank.isAdmin
                  ? 'ADMINISTRATION'
                  : bank.isOrganization
                    ? 'ORGANIZATION BANKING'
                    : 'MEMBER BANKING'
              }}
            </span>

            <strong>
              {{
                bank.isAdmin
                  ? 'BanCSU Admin Console'
                  : 'Your Money. Your Future.'
              }}
            </strong>
          </div>

          <div class="top-actions">
            <button
              class="icon-button"
              type="button"
              aria-label="Toggle theme"
              @click="dark = !dark"
            >
              <Sun v-if="dark" :size="20" />
              <Moon v-else :size="20" />
            </button>

            <span class="avatar">
              {{ bank.currentUser?.fullName?.slice(0, 1) || 'B' }}
            </span>
          </div>
        </header>

        <RouterView />
      </main>

      <nav
        v-if="!bank.isAdmin"
        class="mobile-bottom-nav"
        aria-label="Main navigation"
      >
        <RouterLink
          v-for="item in mobileLinks"
          :key="item.path"
          :to="item.path"
          class="mobile-tab"
          :class="{
            active:
              route.path === item.path ||
              (item.path === '/scan-qr' && route.path === '/qr'),
          }"
        >
          <component
            :is="item.icon"
            class="mobile-tab-icon"
            :size="21"
            :stroke-width="1.8"
          />
          <span>{{ item.label }}</span>
        </RouterLink>
      </nav>
    </template>
  </div>
</template>
