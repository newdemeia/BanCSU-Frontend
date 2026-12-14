
import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'

type Role = 'member' | 'organization' | 'admin'

export type User = {
  id: number
  fullName: string
  username: string
  email: string
  role: Role
  status: string
  balance: number
  accountNumber: string
  accountType: string
  organizationName?: string
}

type Transaction = {
  id: number
  type: string
  description: string
  amount: number
  status: string
  date: string
  userId: number
  reference?: string
  relatedUserId?: number
}

type Loan = {
  id: number
  userId: number
  applicant: string
  principal: number
  paid: number
  purpose: string
  termMonths: number
  status: string
  date: string
  dueDate?: string
  paidDate?: string
  interestRate?: number
}

type Org = {
  id: number
  name: string
  representative: string
  status: string
  email: string
}

type Request = {
  id: number
  type: string
  user: string
  amount: number
  status: string
  date: string
  userId?: number
  note?: string
}

const seedUsers: User[] = [
  {
    id: 1,
    fullName: 'Wonwoo Jeon',
    username: 'wonwoo.jeon',
    email: 'wonwoo@example.com',
    role: 'member',
    status: 'active',
    balance: 4525000,
    accountNumber: '10004821',
    accountType: 'Savings',
  },
  {
    id: 2,
    fullName: 'BanCSU Administrator',
    username: 'admin',
    email: 'admin@bancsu.local',
    role: 'admin',
    status: 'active',
    balance: 0,
    accountNumber: 'ADMIN',
    accountType: 'Admin',
  },
]

function read<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key)
    return value ? (JSON.parse(value) as T) : fallback
  } catch {
    return fallback
  }
}

type LoginResult =
  | 'otp-required'
  | 'success'
  | 'invalid'
  | 'locked'
  | 'role-mismatch'
  | 'otp-invalid'

function dateString(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

function addMonths(dateValue: string, months: number): string {
  const date = new Date(`${dateValue}T12:00:00`)

  if (Number.isNaN(date.getTime())) return ''

  const originalDay = date.getDate()

  date.setDate(1)
  date.setMonth(date.getMonth() + months)

  const lastDay = new Date(
    date.getFullYear(),
    date.getMonth() + 1,
    0,
  ).getDate()

  date.setDate(Math.min(originalDay, lastDay))

  return dateString(date)
}

export const useBankStore = defineStore('bank', () => {
  // =========================================================
  // SHARED DATA
  // Money values are stored in centavos.
  // =========================================================

  const users = ref<User[]>(
    read('bancsu-users', seedUsers),
  )

  const transactions = ref<Transaction[]>(
    read('bancsu-transactions', [
      {
        id: 1,
        userId: 1,
        type: 'Deposit',
        description: 'Initial deposit',
        amount: 4525000,
        status: 'Completed',
        date: new Date().toISOString(),
        reference: 'BCS-INIT-0001',
      },
    ]),
  )

  const loans = ref<Loan[]>(
    read('bancsu-loans', [
      {
        id: 1,
        userId: 1,
        applicant: 'Wonwoo Jeon',
        principal: 1500000,
        paid: 300000,
        purpose: 'School expenses',
        termMonths: 12,
        status: 'Pending',
        date: dateString(new Date()),
        dueDate: '2027-11-24',
        interestRate: 3.5,
      },
    ]),
  )

  const organizations = ref<Org[]>(
    read('bancsu-organizations', [
      {
        id: 1,
        name: 'CSU Student Organization',
        representative: 'Maria Santos',
        status: 'Pending',
        email: 'csu.org@example.com',
      },
    ]),
  )

  const requests = ref<Request[]>(
    read('bancsu-requests', [
      {
        id: 1,
        type: 'Deposit',
        user: 'Wonwoo Jeon',
        amount: 25000,
        status: 'Pending',
        date: dateString(new Date()),
        userId: 1,
      },
      {
        id: 2,
        type: 'Withdrawal',
        user: 'Wonwoo Jeon',
        amount: 10000,
        status: 'Pending',
        date: dateString(new Date()),
        userId: 1,
      },
    ]),
  )

  const currentUserId = ref<number | null>(
    read<number | null>('bancsu-current-user', null),
  )

  const pendingLoginId = ref<number | null>(null)
  const authError = ref('')

  // =========================================================
  // COMPUTED VALUES
  // =========================================================

  const currentUser = computed(
    () =>
      users.value.find(
        (user) => user.id === currentUserId.value,
      ) ?? null,
  )

  const isAdmin = computed(
    () => currentUser.value?.role === 'admin',
  )

  const isOrganization = computed(
    () => currentUser.value?.role === 'organization',
  )

  const myTransactions = computed(() =>
    transactions.value
      .filter(
        (transaction) =>
          transaction.userId === currentUserId.value,
      )
      .slice()
      .sort((a, b) => b.id - a.id),
  )

  const money = (centavos: number) =>
    new Intl.NumberFormat('en-PH', {
      style: 'currency',
      currency: 'PHP',
    }).format(centavos / 100)

  // =========================================================
  // SAVE DATA
  // Data is currently saved in browser localStorage.
  // =========================================================

  function persist() {
    localStorage.setItem(
      'bancsu-users',
      JSON.stringify(users.value),
    )

    localStorage.setItem(
      'bancsu-transactions',
      JSON.stringify(transactions.value),
    )

    localStorage.setItem(
      'bancsu-loans',
      JSON.stringify(loans.value),
    )

    localStorage.setItem(
      'bancsu-organizations',
      JSON.stringify(organizations.value),
    )

    localStorage.setItem(
      'bancsu-requests',
      JSON.stringify(requests.value),
    )

    localStorage.setItem(
      'bancsu-current-user',
      JSON.stringify(currentUserId.value),
    )
  }

  watch(
    [
      users,
      transactions,
      loans,
      organizations,
      requests,
      currentUserId,
    ],
    persist,
    { deep: true },
  )

  // =========================================================
  // REPAIR EXISTING LOAN RECORDS
  // =========================================================

  function repairLoanDates() {
    let changed = false

    for (const loan of loans.value) {
      const borrower = users.value.find(
        (user) => user.id === loan.userId,
      )

      if (borrower) {
        const expectedName =
          borrower.role === 'organization'
            ? borrower.organizationName || borrower.fullName
            : borrower.fullName

        if (
          !loan.applicant ||
          loan.applicant === 'Unknown borrower'
        ) {
          loan.applicant = expectedName
          changed = true
        }
      }

      if (
        !loan.date &&
        Number.isFinite(loan.termMonths) &&
        loan.termMonths > 0
      ) {
        loan.date = dateString(new Date())
        changed = true
      }

      if (
        !loan.dueDate &&
        loan.date &&
        Number.isInteger(loan.termMonths) &&
        loan.termMonths > 0
      ) {
        const derivedDueDate = addMonths(
          loan.date,
          loan.termMonths,
        )

        if (derivedDueDate) {
          loan.dueDate = derivedDueDate
          changed = true
        }
      }
    }

    if (changed) persist()
  }

  repairLoanDates()

  // =========================================================
  // LOGIN
  // Demo OTP: 123456
  // =========================================================

  const lockKey = (username: string) =>
    `bancsu-lock-${username.trim().toLowerCase()}`

  function login(
    username: string,
    password: string,
    expectedRole: Role = 'member',
    otp?: string,
  ): LoginResult {
    authError.value = ''

    const key = lockKey(username)

    const lock = read<{ failures: number; until: number }>(
      key,
      { failures: 0, until: 0 },
    )

    if (lock.until > Date.now()) {
      authError.value =
        'Too many attempts. Try again in 15 minutes.'
      return 'locked'
    }

    const normalizedUsername = username.trim().toLowerCase()

    const user = users.value.find(
      (item) =>
        item.username.toLowerCase() === normalizedUsername ||
        item.email.toLowerCase() === normalizedUsername,
    )

    if (!user || user.status !== 'active') {
      authError.value =
        'Invalid credentials or inactive account.'
      return 'invalid'
    }

    const storedPassword = localStorage.getItem(
      `bancsu-password-${user.id}`,
    )

    const expectedPassword =
      user.role === 'admin'
        ? 'admin123'
        : storedPassword || 'password'

    if (password !== expectedPassword) {
      const failures = lock.failures + 1

      localStorage.setItem(
        key,
        JSON.stringify({
          failures,
          until:
            failures >= 5
              ? Date.now() + 15 * 60 * 1000
              : 0,
        }),
      )

      authError.value =
        failures >= 5
          ? 'Too many attempts. Try again in 15 minutes.'
          : `Invalid credentials. ${
              5 - failures
            } attempt(s) remaining.`

      return failures >= 5 ? 'locked' : 'invalid'
    }

    if (user.role !== expectedRole) {
      authError.value =
        'This account does not match the selected account type.'
      return 'role-mismatch'
    }

    if (otp === undefined) {
      pendingLoginId.value = user.id
      return 'otp-required'
    }

    if (otp !== '123456') {
      authError.value = 'Incorrect OTP. Use 123456.'
      return 'otp-invalid'
    }

    pendingLoginId.value = null
    localStorage.removeItem(key)

    currentUserId.value = user.id

    persist()
    return 'success'
  }

  function logout() {
    currentUserId.value = null
    pendingLoginId.value = null
    persist()
  }

  // =========================================================
  // REGISTRATION
  // =========================================================

  function register(
    fullName: string,
    username: string,
    email: string,
    password: string,
    role: 'member' | 'organization' = 'member',
    organizationName = '',
  ) {
    const duplicate = users.value.some(
      (user) =>
        user.username.toLowerCase() === username.toLowerCase() ||
        user.email.toLowerCase() === email.toLowerCase(),
    )

    if (duplicate) return false

    const id =
      Math.max(0, ...users.value.map((user) => user.id)) + 1

    const accountNumber = String(10000000 + id * 173)

    users.value.push({
      id,
      fullName,
      username,
      email,
      role,
      status: role === 'organization' ? 'pending' : 'active',
      balance: 0,
      accountNumber,
      accountType:
        role === 'organization' ? 'Organization' : 'Savings',
      ...(role === 'organization'
        ? { organizationName }
        : {}),
    })

    localStorage.setItem(
      `bancsu-password-${id}`,
      password,
    )

    if (role === 'organization') {
      organizations.value.unshift({
        id,
        name: organizationName,
        representative: fullName,
        status: 'Pending',
        email,
      })
    }

    persist()
    return true
  }

  // =========================================================
  // TRANSACTION PIN
  // Default demo PIN: 123456
  // =========================================================

  function verifyPin(pin: string) {
    const savedPin = localStorage.getItem(
      `bancsu-pin-${currentUserId.value}`,
    )

    return pin === (savedPin || '123456')
  }

  // =========================================================
  // TRANSACTIONS
  // Amounts must be in centavos.
  // =========================================================

  function record(
    type: string,
    amount: number,
    description: string,
    pin?: string,
  ) {
    const sender = currentUser.value

    if (
      !sender ||
      sender.status !== 'active' ||
      !Number.isSafeInteger(amount) ||
      amount <= 0
    ) {
      return false
    }

    if (
      ['Withdrawal', 'Transfer'].includes(type) &&
      !verifyPin(pin || '')
    ) {
      return false
    }

    if (
      ['Withdrawal', 'Transfer'].includes(type) &&
      sender.balance < amount
    ) {
      return false
    }

    // Transfers are completed immediately.
    if (type === 'Transfer') {
      const targetText = description
        .replace(/^Transfer to\s*/i, '')
        .trim()
        .toLowerCase()

      const recipient = users.value.find(
        (user) =>
          (
            user.accountNumber.toLowerCase() === targetText ||
            user.username.toLowerCase() === targetText ||
            user.email.toLowerCase() === targetText
          ) &&
          user.id !== sender.id &&
          user.role !== 'admin' &&
          user.status === 'active',
      )

      if (!recipient) return false

      sender.balance -= amount
      recipient.balance += amount

      const reference =
        `BCS-${Date.now().toString(36).toUpperCase()}`

      transactions.value.unshift({
        id: Date.now(),
        userId: sender.id,
        type,
        description: `Transfer to ${recipient.fullName}`,
        amount,
        status: 'Completed',
        date: new Date().toISOString(),
        reference,
        relatedUserId: recipient.id,
      })

      transactions.value.unshift({
        id: Date.now() + 1,
        userId: recipient.id,
        type: 'Transfer received',
        description: `Transfer from ${sender.fullName}`,
        amount,
        status: 'Completed',
        date: new Date().toISOString(),
        reference,
        relatedUserId: sender.id,
      })

      persist()
      return true
    }

    // Withdrawals must use requestWithdrawal().
    // This prevents the withdrawal from bypassing admin approval.
    if (type === 'Withdrawal') {
      return false
    }

    // Deposits through record() remain immediate for compatibility.
    // For a member-requested cash deposit, use requestDeposit().
    if (type === 'Deposit') {
      sender.balance += amount
    }

    transactions.value.unshift({
      id: Date.now(),
      userId: sender.id,
      type,
      description,
      amount,
      status: 'Completed',
      date: new Date().toISOString(),
      reference:
        `BCS-${Date.now().toString(36).toUpperCase()}`,
    })

    persist()
    return true
  }

  // =========================================================
  // MEMBER/ORGANIZATION DEPOSIT REQUESTS
  // =========================================================

  function requestDeposit(
    amount: number,
    note = '',
  ): boolean {
    const user = currentUser.value

    if (
      !user ||
      !['member', 'organization'].includes(user.role) ||
      user.status !== 'active' ||
      !Number.isSafeInteger(amount) ||
      amount <= 0
    ) {
      return false
    }

    requests.value.unshift({
      id:
        Math.max(0, ...requests.value.map((item) => item.id)) + 1,
      type: 'Deposit',
      user:
        user.role === 'organization'
          ? user.organizationName || user.fullName
          : user.fullName,
      amount,
      status: 'Pending',
      date: new Date().toISOString(),
      userId: user.id,
      note: note.trim(),
    })

    persist()
    return true
  }

  // =========================================================
  // MEMBER/ORGANIZATION WITHDRAWAL REQUESTS
  // Amounts must be in centavos.
  // The balance is NOT deducted until admin approval.
  // =========================================================

  function requestWithdrawal(
    amount: number,
    pin: string,
    note = '',
  ): boolean {
    const user = currentUser.value

    if (
      !user ||
      !['member', 'organization'].includes(user.role) ||
      user.status !== 'active' ||
      !Number.isSafeInteger(amount) ||
      amount <= 0
    ) {
      return false
    }

    if (!verifyPin(pin)) {
      return false
    }

    if (user.balance < amount) {
      return false
    }

    // Reserve the available balance for pending withdrawals.
    // This prevents users from submitting requests that together
    // exceed their current balance.
    const pendingWithdrawals = requests.value
      .filter(
        (request) =>
          request.userId === user.id &&
          request.type === 'Withdrawal' &&
          request.status === 'Pending',
      )
      .reduce(
        (total, request) => total + request.amount,
        0,
      )

    if (pendingWithdrawals + amount > user.balance) {
      return false
    }

    const requestId =
      Math.max(0, ...requests.value.map((item) => item.id)) + 1

    requests.value.unshift({
      id: requestId,
      type: 'Withdrawal',
      user:
        user.role === 'organization'
          ? user.organizationName || user.fullName
          : user.fullName,
      amount,
      status: 'Pending',
      date: new Date().toISOString(),
      userId: user.id,
      note: note.trim(),
    })

    persist()
    return true
  }

  // =========================================================
  // ADMIN/CASHIER DEPOSIT
  // =========================================================

  function adminDeposit(
    userId: number,
    amount: number,
    note = '',
  ): boolean {
    if (
      !isAdmin.value ||
      !Number.isSafeInteger(amount) ||
      amount <= 0
    ) {
      return false
    }

    const user = users.value.find(
      (item) =>
        item.id === userId &&
        ['member', 'organization'].includes(item.role) &&
        item.status === 'active',
    )

    if (!user) return false

    user.balance += amount

    const reference =
      `BCS-DEP-${Date.now().toString(36).toUpperCase()}`

    transactions.value.unshift({
      id: Date.now(),
      userId: user.id,
      type: 'Deposit',
      description: `Cashier deposit${
        note.trim() ? ` - ${note.trim()}` : ''
      }`,
      amount,
      status: 'Completed',
      date: new Date().toISOString(),
      reference,
    })

    persist()
    return true
  }

  // =========================================================
  // LOAN APPLICATION
  // Input is PHP; storage is centavos.
  // =========================================================

  function applyLoan(
    amount: number,
    purpose: string,
    termMonths: number,
  ) {
    const user = currentUser.value

    if (
      !user ||
      !['member', 'organization'].includes(user.role) ||
      user.status !== 'active' ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !Number.isInteger(termMonths) ||
      termMonths <= 0
    ) {
      return
    }

    const today = new Date()
    const applicationDate = dateString(today)
    const dueDate = addMonths(applicationDate, termMonths)

    const applicant =
      user.role === 'organization'
        ? user.organizationName || user.fullName
        : user.fullName

    loans.value.unshift({
      id: Date.now(),
      userId: user.id,
      applicant,
      principal: Math.round(amount * 100),
      paid: 0,
      purpose,
      termMonths,
      status: 'Pending',
      date: applicationDate,
      dueDate,
      interestRate: 3.5,
    })

    persist()
  }

  // =========================================================
  // LOAN REPAYMENT
  // Amount is in centavos; this version tracks principal only.
  // =========================================================

  function repayLoan(
    loanId: number,
    amount: number,
    pin: string,
  ) {
    const user = currentUser.value

    const loan = loans.value.find(
      (item) =>
        item.id === loanId &&
        item.userId === user?.id,
    )

    if (
      !user ||
      user.status !== 'active' ||
      !loan ||
      !['Approved', 'Active'].includes(loan.status)
    ) {
      return false
    }

    if (
      !Number.isSafeInteger(amount) ||
      amount <= 0 ||
      !verifyPin(pin)
    ) {
      return false
    }

    const outstanding = Math.max(
      0,
      loan.principal - loan.paid,
    )

    if (
      outstanding <= 0 ||
      amount > outstanding ||
      amount > user.balance
    ) {
      return false
    }

    const now = new Date()
    const paymentDate = dateString(now)

    user.balance -= amount
    loan.paid += amount

    if (loan.paid >= loan.principal) {
      loan.paid = loan.principal
      loan.paidDate = paymentDate

      const due = loan.dueDate
        ? new Date(`${loan.dueDate}T00:00:00`)
        : null

      const paid = new Date(`${paymentDate}T00:00:00`)

      loan.status =
        due && paid.getTime() < due.getTime()
          ? 'Paid Early'
          : 'Paid'
    } else {
      loan.status = 'Active'
    }

    transactions.value.unshift({
      id: Date.now(),
      userId: user.id,
      type: 'Loan Repayment',
      description: `Loan repayment - ${loan.purpose}`,
      amount,
      status: 'Completed',
      date: now.toISOString(),
      reference:
        `BCS-LOAN-${Date.now().toString(36).toUpperCase()}`,
    })

    persist()
    return true
  }

  // =========================================================
  // ADMIN APPROVALS
  // =========================================================

  function adminDecision(
    collection: 'loans' | 'organizations' | 'requests',
    id: number,
    status: string,
  ): boolean {
    // Only an administrator may approve or reject records.
    if (!isAdmin.value) return false

    if (!['Approved', 'Rejected'].includes(status)) {
      return false
    }

    const lists = {
      loans: loans.value,
      organizations: organizations.value,
      requests: requests.value,
    }

    const list = lists[collection] as Array<any>
    const item = list.find((entry) => entry.id === id)

    if (!item || item.status !== 'Pending') {
      return false
    }

    // -----------------------------------------
    // LOAN APPROVAL
    // -----------------------------------------

    if (
      collection === 'loans' &&
      status === 'Approved'
    ) {
      const borrower = users.value.find(
        (user) => user.id === item.userId,
      )

      if (!borrower || borrower.status !== 'active') {
        return false
      }

      item.status = 'Approved'
      borrower.balance += item.principal

      transactions.value.unshift({
        id: Date.now(),
        userId: borrower.id,
        type: 'Loan Disbursement',
        description: `Approved loan - ${item.purpose}`,
        amount: item.principal,
        status: 'Completed',
        date: new Date().toISOString(),
        reference: `BCS-LOAN-${item.id}`,
      })

      persist()
      return true
    }

    // -----------------------------------------
    // REQUEST APPROVAL/REJECTION
    // -----------------------------------------

    if (collection === 'requests') {
      const request = item as Request

      const user = users.value.find(
        (entry) => entry.id === request.userId,
      )

      // Validate a deposit request before approving it.
      if (
        status === 'Approved' &&
        request.type === 'Deposit'
      ) {
        if (
          !user ||
          user.status !== 'active' ||
          !Number.isSafeInteger(request.amount) ||
          request.amount <= 0
        ) {
          return false
        }

        user.balance += request.amount

        transactions.value.unshift({
          id: Date.now(),
          userId: user.id,
          type: 'Deposit',
          description: 'Cash deposit approved by cashier/admin',
          amount: request.amount,
          status: 'Completed',
          date: new Date().toISOString(),
          reference:
            `BCS-DEP-${Date.now().toString(36).toUpperCase()}`,
        })
      }

      // Validate and process a withdrawal only on approval.
      if (
        status === 'Approved' &&
        request.type === 'Withdrawal'
      ) {
        if (
          !user ||
          user.status !== 'active' ||
          !Number.isSafeInteger(request.amount) ||
          request.amount <= 0 ||
          user.balance < request.amount
        ) {
          return false
        }

        // Deduct the balance exactly once.
        // The request must still be Pending at this point.
        user.balance -= request.amount

        transactions.value.unshift({
          id: Date.now(),
          userId: user.id,
          type: 'Withdrawal',
          description: 'Withdrawal approved by admin/cashier',
          amount: request.amount,
          status: 'Completed',
          date: new Date().toISOString(),
          reference:
            `BCS-WD-${Date.now().toString(36).toUpperCase()}`,
        })
      }

      // Update the request status after successful processing,
      // or mark it Rejected without changing the balance.
      request.status = status

      persist()
      return true
    }

    // -----------------------------------------
    // ORGANIZATION APPROVAL/REJECTION
    // -----------------------------------------

    if (collection === 'organizations') {
      const organization = item as Org

      const user = users.value.find(
        (entry) => entry.id === organization.id,
      )

      organization.status = status

      if (user) {
        user.status =
          status === 'Approved' ? 'active' : 'suspended'
      }

      persist()
      return true
    }

    // Unknown collection or unsupported operation.
    return false
  }

  // =========================================================
  // DELETE LOAN (ADMIN ONLY)
  // =========================================================

  function deleteLoan(loanId: number): boolean {
    if (!isAdmin.value) return false

    const index = loans.value.findIndex(
      (loan) => loan.id === loanId,
    )

    if (index === -1) return false

    loans.value.splice(index, 1)

    persist()
    return true
  }

  // =========================================================
  // PROFILE
  // =========================================================

  function updateProfile(
    fullName: string,
    email: string,
  ) {
    if (!currentUser.value) return

    currentUser.value.fullName = fullName
    currentUser.value.email = email

    for (const loan of loans.value) {
      if (loan.userId === currentUser.value.id) {
        loan.applicant =
          currentUser.value.role === 'organization'
            ? currentUser.value.organizationName ||
              currentUser.value.fullName
            : currentUser.value.fullName
      }
    }

    persist()
  }

  // =========================================================
  // EXPORT STORE STATE AND FUNCTIONS
  // =========================================================

  return {
    users,
    transactions,
    loans,
    organizations,
    requests,

    currentUser,
    currentUserId,
    pendingLoginId,

    isAdmin,
    isOrganization,
    myTransactions,

    money,
    login,
    logout,
    register,

    record,
    requestDeposit,
    requestWithdrawal,
    adminDeposit,

    applyLoan,
    repayLoan,
    adminDecision,
    deleteLoan,

    updateProfile,
    verifyPin,

    authError,
  }
})
