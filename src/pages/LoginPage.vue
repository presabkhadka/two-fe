<script setup>
import { api } from 'src/boot/axios'
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const email = ref("")
const password = ref("")
const showPassword = ref(false)
const loading = ref(false)

const handleLogin = async () => {
  if (!email.value || !password.value) {
   console.log("empty input fields");
    return
  }

  loading.value = true

  try {
    const res = await api.post('user/login', {
      email: email.value,
      password: password.value
    })

    console.log("token", res.data)

    localStorage.setItem('token', res.data.token)

    router.push('/')

  } catch (error) {
    console.error('Login error:', error)
  } finally {
    loading.value = false
  }
}

const togglePasswordVisibility = () => {
  showPassword.value = !showPassword.value
}
</script>

<template>
  <div class="tw-h-screen tw-grid tw-grid-cols-1 md:tw-grid-cols-12">
    <div class="tw-flex-col tw-col-span-5 tw-flex md:tw-flex-row tw-items-center md:tw-justify-center">
      <h3 class="tw-text-3xl tw-font-bold md:tw-hidden tw-text-center tw-pt-6">
        Hi, Welcome back to 👋
        <br />
        <span class="tw-text-5xl tw-font-bold">Product CRUD</span>
      </h3>

      <div class="tw-h-full tw-flex tw-items-center">
        <form @submit.prevent="handleLogin">
          <div class="tw-flex tw-flex-col tw-gap-4">
            <div class="tw-flex tw-flex-col">
              <label for="email" class="tw-text-slate-500">Email</label>
              <input
                id="email"
                type="email"
                v-model="email"
                placeholder="Enter your email."
                class="tw-border tw-border-slate-300 tw-px-4 tw-py-2 tw-rounded-lg focus:tw-outline-slate-400 tw-text-slate-500"
                :disabled="loading"
              />
            </div>

            <div class="tw-flex tw-flex-col">
              <label for="password" class="tw-text-slate-500">Password</label>
              <div class="tw-relative">
                <input
                  id="password"
                  :type="showPassword ? 'text' : 'password'"
                  v-model="password"
                  placeholder="Enter your password."
                  class="tw-w-full tw-border tw-border-slate-300 tw-px-4 tw-py-2 tw-rounded-lg focus:tw-outline-slate-400 tw-text-slate-500"
                  :disabled="loading"
                />
                <button
                  type="button"
                  class="tw-absolute tw-top-2 tw-right-3"
                  @click="togglePasswordVisibility"
                  :disabled="loading"
                >
                  <q-icon
                    :name="showPassword ? 'visibility' : 'visibility_off'"
                    color="gray"
                  />
                </button>
              </div>
            </div>

            <p class="tw-italic tw-text-slate-500 tw-text-sm">
              Don't have an account?
              <span
                class="tw-text-blue-300 tw-font-semibold tw-underline hover:tw-cursor-pointer"
                @click="router.push('/auth/signup')"
              >
                Register
              </span>
            </p>

            <button
              type="submit"
              class="tw-border tw-border-slate-300 tw-flex tw-justify-center tw-px-4 tw-py-2 tw-rounded-lg tw-text-white tw-bg-blue-300 hover:tw-bg-blue-400 hover:tw-cursor-pointer hover:tw-scale-105 tw-transition-all tw-duration-200 disabled:tw-opacity-50 disabled:tw-cursor-not-allowed"
              :disabled="loading"
            >
              <span v-if="!loading">Login</span>
              <q-spinner v-else color="white" size="20px" />
            </button>
          </div>
        </form>
      </div>
    </div>

    <div class="tw-hidden tw-col-span-7 tw-bg-gradient-to-r tw-from-green-300 tw-to-blue-300 tw-rounded-l-4xl md:tw-flex tw-justify-center tw-items-center">
      <h3 class="tw-text-4xl tw-text-white tw-font-bold">
        Hi, Welcome back to 👋
        <br />
        <span class="tw-text-8xl tw-text-white tw-font-bold">Product CRUD</span>
      </h3>
    </div>
  </div>
</template>
