const saveProduct = async () => {
  // Validation
  if (!form.value.name.trim()) {
    $q.notify({ type: 'warning', message: 'Product name is required' })
    return
  }

  if (form.value.quantity < 0) {
    $q.notify({ type: 'warning', message: 'Quantity must be positive' })
    return
  }

  saving.value = true

  try {
    if (editMode.value) {
      const response = await productStore.editProduct(form.value, form.value._id)
      console.log('Edit response:', response)

      // Update the product in the list immediately
      const index = products.value.findIndex(p => p._id === form.value._id)
      if (index !== -1) {
        products.value[index] = { ...form.value }
      }

      $q.notify({ type: 'positive', message: 'Product updated successfully' })
    } else {
      const response = await productStore.createProduct(form.value)
      console.log('Create response:', response)

      // Add the new product to the list immediately
      if (response?.newProduct) {
        products.value.push(response.newProduct)
      }

      $q.notify({ type: 'positive', message: 'Product created successfully' })
    }

    // Close dialog immediately after success
    showDialog.value = false

  } catch (error) {
    console.error('Save error:', error)
    $q.notify({ type: 'negative', message: 'Operation failed' })
  } finally {
    saving.value = false
  }
}<template>
  <div class="tw-px-6 tw-py-4 tw-bg-gray-50 tw-min-h-screen">
    <!-- Header -->
    <div class="tw-flex tw-justify-between tw-items-center tw-mb-6">
      <h5 class="tw-font-semibold tw-text-xl tw-text-gray-800">Products</h5>
      <q-btn
        color="primary"
        label="Add Product"
        class="tw-rounded-lg tw-font-medium tw-px-4 tw-py-2"
        icon="add"
        @click="openDialog()"
      />
    </div>

    <!-- Product Cards Grid -->
    <div
      v-if="!loading && products.length"
      class="tw-grid tw-gap-6 sm:tw-grid-cols-2 lg:tw-grid-cols-3 xl:tw-grid-cols-4"
    >
      <q-card
        v-for="product in products"
        :key="product._id"
        class="tw-rounded-2xl tw-shadow-sm tw-bg-white tw-border tw-border-gray-100 tw-transition tw-duration-200 hover:tw-shadow-md hover:tw-border-gray-200"
      >
        <q-card-section class="tw-flex tw-justify-between tw-items-start tw-pb-2">
          <div>
            <div class="tw-text-lg tw-font-semibold tw-text-gray-800">
              {{ product.name }}
            </div>
            <div class="tw-text-sm tw-text-gray-500">
              Qty: {{ product.quantity }}
            </div>
          </div>
          <div class="tw-flex tw-space-x-1">
            <q-btn
              dense
              flat
              icon="edit"
              color="primary"
              class="hover:tw-bg-blue-50 tw-rounded-lg"
              @click="openDialog(product)"
            />

<q-btn
  dense
  flat
  icon="delete"
  color="negative"
  class="hover:tw-bg-red-50 tw-rounded-lg"
  @click="deleteProduct(product._id)"
/>

          </div>
        </q-card-section>

        <q-separator />

        <q-card-section class="tw-text-gray-600 tw-text-sm">
          {{ product.description || 'No description provided.' }}
        </q-card-section>
      </q-card>
    </div>

    <!-- Empty State -->
    <div
      v-else-if="!loading && !products.length"
      class="tw-flex tw-flex-col tw-items-center tw-justify-center tw-h-64 tw-text-gray-500"
    >
      <q-icon name="inventory_2" size="48px" class="tw-mb-2 tw-text-gray-400" />
      <p>No products found. Click "Add Product" to create one.</p>
    </div>

    <!-- Loading State -->
    <div v-else class="tw-flex tw-justify-center tw-items-center tw-h-64">
      <q-spinner color="primary" size="40px" />
    </div>

    <!-- Create/Edit Dialog -->
    <q-dialog v-model="showDialog" persistent>
      <q-card class="tw-rounded-2xl tw-shadow-md tw-p-2 tw-w-full tw-max-w-md">
        <q-card-section class="tw-text-lg tw-font-semibold tw-text-gray-800 tw-border-b tw-border-gray-200">
          {{ editMode ? 'Edit Product' : 'Create Product' }}
        </q-card-section>

        <q-card-section class="tw-space-y-3">
          <q-input
            v-model="form.name"
            label="Name"
            filled
            dense
            :rules="[val => !!val || 'Name is required']"
          />
          <q-input
            v-model="form.description"
            label="Description"
            filled
            dense
            type="textarea"
            autogrow
          />
          <q-input
            v-model.number="form.quantity"
            label="Quantity"
            type="number"
            filled
            dense
            :rules="[val => val >= 0 || 'Quantity must be positive']"
          />
        </q-card-section>

        <q-card-actions align="right" class="tw-border-t tw-border-gray-200 tw-pt-2">
          <q-btn flat label="Cancel" v-close-popup class="tw-font-medium tw-text-gray-600" />
          <q-btn
            color="primary"
            label="Save"
            class="tw-font-medium tw-rounded-lg"
            @click="saveProduct"
            :loading="saving"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useQuasar } from 'quasar'
import { useProductStore } from 'src/stores/product.store'
import { nextTick } from 'vue'

const $q = useQuasar()
const productStore = useProductStore()

const products = ref<any[]>([])
const loading = ref(false)
const saving = ref(false)
const deleting = ref(false)
const showDialog = ref(false)
const showDeleteConfirm = ref(false)
const editMode = ref(false)
const deleteId = ref<string | null>(null)

const form = ref({
  _id: '',
  name: '',
  description: '',
  quantity: 0,
})

const fetchProducts = async () => {
  loading.value = true
  try {
    const res = await productStore.fetchProducts()
    console.log('Fetch response:', res)
    products.value = res?.fetchAllProducts || []
    console.log('Products loaded:', products.value.length)
  } catch (error) {
    console.error('Fetch error:', error)
    $q.notify({ type: 'negative', message: 'Failed to load products' })
  } finally {
    loading.value = false
  }
}

const openDialog = (row?: any) => {
  if (row) {
    editMode.value = true
    form.value = {
      _id: row._id,
      name: row.name,
      description: row.description,
      quantity: row.quantity
    }
  } else {
    editMode.value = false
    form.value = { _id: '', name: '', description: '', quantity: 0 }
  }
  showDialog.value = true
}

const saveProduct = async () => {
  // Validation
  if (!form.value.name.trim()) {
    $q.notify({ type: 'warning', message: 'Product name is required' })
    return
  }

  if (form.value.quantity < 0) {
    $q.notify({ type: 'warning', message: 'Quantity must be positive' })
    return
  }

  saving.value = true
  let operationSuccess = false

  try {
    if (editMode.value) {
      const response = await productStore.editProduct(form.value, form.value._id)
      console.log('Edit response:', response)
      operationSuccess = true
      $q.notify({ type: 'positive', message: 'Product updated successfully' })
    } else {
      const response = await productStore.createProduct(form.value)
      console.log('Create response:', response)
      operationSuccess = true
      $q.notify({ type: 'positive', message: 'Product created successfully' })
    }
  } catch (error) {
    console.error('Save error:', error)
    $q.notify({ type: 'negative', message: 'Operation failed' })
  } finally {
    saving.value = false

    // Always close dialog if operation was successful
    if (operationSuccess) {
      showDialog.value = false

      // Refresh in background (don't await)
      fetchProducts().catch(err => {
        console.error('Background fetch error:', err)
      })
    }
  }
}

const deleteProduct = async (id: string) => {
  deleting.value = true
  try {
    const response = await productStore.deleteProduct(id)
    console.log('Delete response:', response)

    // Remove the product from the list immediately
    products.value = products.value.filter(p => p._id !== id)

    $q.notify({ type: 'positive', message: 'Product deleted successfully' })
  } catch (error) {
    console.error('Delete error:', error)
    $q.notify({ type: 'negative', message: 'Failed to delete product' })
  } finally {
    deleting.value = false
  }
}



onMounted(fetchProducts)
</script>
