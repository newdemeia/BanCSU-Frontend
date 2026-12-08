 <script setup lang="ts">
import { computed, inject } from 'vue'
import { RouterLink } from 'vue-router'

const {
  bank,
  section,
  interestRate,
  dailyLimit,
  saved,
  transactionSearch,
  transactionType,
  transactionStatus,
  sectionTitles,
  title,
  pendingLoans,
  pendingOrgs,
  pendingRequests,
  approvedLoans,
  outstanding,
  totalPaid,
  totalDeposits,
  totalWithdrawals,
  totalTransfers,
  totalVolume,
  attentionCount,
  recentTransactions,
  transactionTypes,
  filteredTransactions,
  monthlyActivity,
  maxMonthlyActivity,
  loanStatusSummary,
  maxLoanCount,
  completedLoans,
  earlyPayers,
  earlyPayerRate,
  monthlyEarlyTrend,
  maxEarlyTrend,
  decide,
  downloadCsv,
  exportTransactions,
  exportLoans,
  exportEarlyPayers,
  saveSettings,
} = inject<any>('adminFeatureContext')!

// Sort registered users alphabetically by full name (A–Z).
const alphabeticalUsers = computed(() =>
  [...bank.users].sort((a, b) =>
    a.fullName.localeCompare(b.fullName, undefined, {
      sensitivity: 'base',
    }),
  ),
)
</script>

<template>
  <section class="card">
    <div class="section-heading">
      <h2>Registered users</h2>
      <span class="pill">
        {{ bank.users.length }} accounts
      </span>
    </div>

    <div
      v-for="user in alphabeticalUsers"
      :key="user.id"
      class="admin-row"
    >
      <span class="avatar">
        {{ user.fullName.slice(0, 1) }}
      </span>

      <div class="row-main">
        <strong>{{ user.fullName }}</strong>
        <small>@{{ user.username }} · {{ user.email }}</small>
        <small>
          {{ user.role }} · Account {{ user.accountNumber }}
        </small>
      </div>

      <span class="status" :class="user.status">
        {{ user.status }}
      </span>

      <button
        v-if="user.role !== 'admin'"
        class="btn small ghost"
        @click="
          user.status =
            user.status === 'active' ? 'suspended' : 'active'
        "
      >
        {{ user.status === 'active' ? 'Suspend' : 'Activate' }}
      </button>
    </div>
  </section>
</template>
