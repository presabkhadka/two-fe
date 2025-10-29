import { defineStore } from 'pinia'
import { api } from 'src/boot/axios'
import { ref } from 'vue'

interface Products {
  _id: string
  name: string
  description: string
  quantity: number
}

export const useProductStore = defineStore('product', () => {
  const product = ref<Products[]>([])

  const fetchProducts = async () => {
    const res = await api.get('product/')
    return res.data
  }

  const createProduct = async (data: any) => {
    const res = await api.post('product/create', data)
    return res.data
  }

  const editProduct = async (data: any, id: any) => {
    const res = await api.patch(`product/edit/${id}`, data)
    return res.data
  }

  const deleteProduct = async (id: any) => {
    const res = await api.delete(`product/delete/${id}`)
    return res.data
  }

  return {
    product,
    fetchProducts,
    createProduct,
    editProduct,
    deleteProduct
  }
})
