<script setup lang="ts">
import { useRouter, RouterLink } from 'vue-router'
import {
  UserRound,
  Building2,
  ShieldCheck,
} from 'lucide-vue-next'

const router = useRouter()

type AccountType = 'member' | 'organization' | 'admin'

function choose(type: AccountType) {
  if (type === 'admin') {
    router.push('/admin/login')
    return
  }

  router.push({
    path: '/login',
    query: { type },
  })
}
</script>

<template>
  <main class="role-page">
    <!-- LEFT: WELCOME SECTION -->
    <section class="role-intro">
      <div class="brand large">
        <img
          src="/BanCSULogo.png"
          alt="BanCSU Logo"
          class="brand-logo"
        />
        <span>BanCSU</span>
      </div>

      <span class="eyebrow">
        YOUR MONEY. YOUR FUTURE.
      </span>

      <h1>
        Welcome to<br />
        smarter banking.
      </h1>

      <p>
        Your banking journey starts here. Choose the account
        that suits you and enjoy convenient banking services
        designed for individuals, organizations, and administrators.
      </p>
    </section>

    <!-- RIGHT: ACCOUNT TYPE SELECTION -->
    <section
      class="role-options"
      aria-labelledby="choose-title"
    >
      <div class="role-options-content">
        <span class="eyebrow">
          GET STARTED
        </span>

        <h2 id="choose-title">
          How will you use BanCSU?
        </h2>

        <!-- MEMBER -->
        <button
          type="button"
          class="role-card"
          @click="choose('member')"
        >
          <span
            class="role-symbol member-symbol"
            aria-hidden="true"
          >
            <UserRound :size="25" :stroke-width="1.8" />
          </span>

          <span class="role-copy">
            <strong>Member</strong>
            <small>
              Personal account, transfers, deposits,
              withdrawals, loans and history.
            </small>
            <em>Mobile banking experience</em>
          </span>

          <span class="role-arrow" aria-hidden="true">→</span>
        </button>

        <!-- ORGANIZATION -->
        <button
          type="button"
          class="role-card"
          @click="choose('organization')"
        >
          <span
            class="role-symbol organization-symbol"
            aria-hidden="true"
          >
            <Building2 :size="25" :stroke-width="1.8" />
          </span>

          <span class="role-copy">
            <strong>Organization</strong>
            <small>
              Organization account access and banking
              activities for registered groups.
            </small>
            <em>Mobile banking experience</em>
          </span>

          <span class="role-arrow" aria-hidden="true">→</span>
        </button>

        <!-- ADMINISTRATOR -->
        <button
          type="button"
          class="role-card admin-role"
          @click="choose('admin')"
        >
          <span
            class="role-symbol admin-symbol"
            aria-hidden="true"
          >
            <ShieldCheck :size="25" :stroke-width="1.8" />
          </span>

          <span class="role-copy">
            <strong>Administrator</strong>
            <small>
              Manage members, organizations, loans,
              approvals, reports and settings.
            </small>
            <em>Desktop admin console</em>
          </span>

          <span class="role-arrow" aria-hidden="true">→</span>
        </button>

        <!-- REGISTRATION LINKS -->
        <div class="form-foot">
          <p>New to BanCSU?</p>

          <RouterLink to="/register">
            Register a personal account
          </RouterLink>

          <span>or</span>

          <RouterLink to="/register?type=organization">
            Register an organization
          </RouterLink>
        </div>
      </div>
    </section>
  </main>
</template>

<style scoped>
/* Full-page campus background with a smooth green fade */
.role-page {
  position: relative;
  isolation: isolate;
  overflow: hidden;

  background-color: #153b28;
  background-image:
    linear-gradient(
      90deg,
      rgba(15, 43, 27, 0.98) 0%,
      rgba(15, 43, 27, 0.94) 25%,
      rgba(15, 43, 27, 0.82) 42%,
      rgba(15, 43, 27, 0.48) 59%,
      rgba(15, 43, 27, 0.18) 78%,
      rgba(15, 43, 27, 0.12) 100%
    ),
    url('/images/csu-campus.webp');

  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

/* Keep the original two-column layout */
.role-intro,
.role-options {
  position: relative;
  z-index: 1;
  background: transparent;
}

/* Keep account selection content above the background */
.role-options-content {
  position: relative;
  z-index: 1;
  width: 100%;
}

/* Dark translucent cards for contrast */
.role-options .role-card {
  background: rgba(17, 31, 23, 0.88);
  border: 1px solid rgba(204, 230, 211, 0.20);
  border-radius: 16px;

  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);

  transition:
    background-color 180ms ease,
    border-color 180ms ease,
    transform 180ms ease;
}

.role-options .role-card:hover {
  background: rgba(25, 48, 34, 0.95);
  border-color: rgba(86, 220, 143, 0.55);
  transform: translateY(-2px);
}

/* Visible keyboard focus */
.role-options .role-card:focus-visible {
  outline: 2px solid #65e59b;
  outline-offset: 4px;
}

/* Registration links */
.role-options .form-foot a {
  color: #57df91;
  text-decoration: none;
}

.role-options .form-foot a:hover {
  color: #9bf2bd;
  text-decoration: underline;
}

/* Mobile background */
@media (max-width: 768px) {
  .role-page {
    background-position: 65% center;
    background-image:
      linear-gradient(
        180deg,
        rgba(15, 43, 27, 0.76) 0%,
        rgba(15, 43, 27, 0.88) 45%,
        rgba(15, 43, 27, 0.96) 100%
      ),
      url('/images/csu-campus.webp');
  }
}

/* Respect reduced-motion preferences */
@media (prefers-reduced-motion: reduce) {
  .role-options .role-card {
    transition: none;
  }

  .role-options .role-card:hover {
    transform: none;
  }
}

/* Clean registration area */
.role-options-content .form-foot {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;

  margin: 22px 0 0;
  padding: 8px 0;

  background: transparent;
  border: none;
  border-radius: 0;
  box-shadow: none;

  color: #ffffff;
  text-align: center;
  font-size: 13px;
  line-height: 1.5;
}

.role-options-content .form-foot p {
  margin: 0 0 2px;
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
}

.role-options-content .form-foot a {
  display: inline-block;
  padding: 9px 18px;
  border: 1px solid rgba(117, 239, 165, 0.45);
  border-radius: 8px;

  color: #a4f5bf;
  background: rgba(8, 35, 20, 0.55);

  font-size: 13px;
  font-weight: 600;
  text-decoration: none;

  transition:
    background 180ms ease,
    border-color 180ms ease,
    color 180ms ease,
    transform 180ms ease;
}

.role-options-content .form-foot a:hover {
  color: #ffffff;
  background: #08783b;
  border-color: #75efa5;
  transform: translateY(-1px);
}

.role-options-content .form-foot a:focus-visible {
  outline: 2px solid #ffffff;
  outline-offset: 3px;
}

.role-options-content .form-foot span {
  margin: -3px 0;
  color: #e0eee4;
  font-size: 12px;
}

@media (max-width: 768px) {
  .role-options-content .form-foot {
    margin-top: 18px;
    gap: 10px;
  }

  .role-options-content .form-foot a {
    width: min(100%, 280px);
    text-align: center;
  }
}

</style>
