import { ref } from 'vue';
import { defineStore } from 'pinia';
import { API_URL } from '@/constants/variables';
import { useRouter } from 'vue-router';
import { addCurrencyMask } from '@/constants/utils';

export const useOrderStore = defineStore('orderState', () => {
  const orders = ref([]);
  const rawOrders = ref([]);
  const hasError = ref(false);
  const loadingOrders = ref(true);

  const router = useRouter();

  const isRequestOngoing = ref(false);

  let isRunning = false;

  const addValuesToOrder = (order) => {
    if (!order.id) order.id = order._id;

    if (!order.formattedDate) {
      order.formattedDate = new Date(order.createdAt).toLocaleDateString(
        'pt-BR',
        {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }
      );
    }

    if (!order.price_display) {
      order.price_display = `R$ ${addCurrencyMask(order.totalPrice)}`;
    }

    if (!order.payment_status_display) {
      switch (order.paymentStatus) {
        case 'pending':
          order.payment_status_display = 'Aguardando pagamento';
          break;
        case 'approved':
          order.payment_status_display = 'Pagamento aprovado';
          break;
        case 'refused':
          order.payment_status_display = 'Pagamento recusado';
          break;
        case 'analyzing':
          order.payment_status_display = 'Pagamento em análise';
          break;
        case 'refunded':
          order.payment_status_display = 'Pagamento estornado';
          break;
        case 'canceled':
          order.payment_status_display = 'Pagamento cancelado';
          break;
        default:
          order.payment_status_display = 'Aguardando pagamento';
          break;
      }
    }

    if (!order.delivery_status_display) {
      switch (order.deliveryStatus) {
        case 'pending':
          order.delivery_status_display = order.userGoGetIt
            ? 'Aguardando retirada'
            : 'Pendente de envio';
          break;
        case 'transit':
          order.delivery_status_display = 'Em trânsito';
          break;
        case 'delivered':
          order.delivery_status_display = 'Entregue';
          break;
        case 'canceled':
          order.delivery_status_display = 'Cancelado';
          break;
        default:
          order.delivery_status_display = 'Pendente';
          break;
      }
    }

    if (!order.order_status_display) {
      switch (order.orderStatus) {
        case 'pending':
          order.order_status_display = 'Aguardando aprovação';
          break;
        case 'processing':
          order.order_status_display = 'Em produção';
          break;
        case 'ready':
          order.order_status_display = 'Pronto';
          break;
        case 'canceled':
          order.order_status_display = 'Cancelado';
          break;
        case 'delivered':
          order.order_status_display = 'Entregue';
          break;
        case 'finished':
          order.order_status_display = 'Finalizado';
          break;
        default:
          order.order_status_display = 'Aguardando aprovação';
          break;
      }
    }

    if (!order.order_number_display) {
      order.order_number_display = `#${order.orderNumber}`;
    }

    return order;
  };

  const addIdOnOrders = (orders) => {
    if (!orders?.length) return [];
    return orders.map((order) => addValuesToOrder(order));
  };

  const initOrders = async () => {
    try {
      if (isRunning) return;
      isRunning = true;
      loadingOrders.value = true;

      const url = `${API_URL}/orders`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Network response was not ok');
      if (response.status !== 200) {
        loadingOrders.value = false;
        isRequestOngoing.value = false;
        if (rawOrders.value.length) {
          rawOrders.value = [];
          orders.value = [];
        }
        return;
      }

      response
        .json()
        .then(async (data) => {
          if (!data.length) {
            hasError.value = true;
            isRunning = false;
            loadingOrders.value = false;
            return;
          }
          if (hasError.value) hasError.value = false;
          rawOrders.value = addIdOnOrders(data);
          orders.value = rawOrders.value;
        })
        .catch((err) => {
          hasError.value = true;
          console.error(`Error init orders (1): `, err);
        });
    } catch (err) {
      hasError.value = true;
      console.error(`Error init orders (2): `, err);
    } finally {
      loadingOrders.value = false;
      isRunning = false;
    }
  };

  const parseOrder = (order) => {
    try {
      const data = {
        cart: order.cart,
        totalDiscount: order.totalDiscount,
        totalPrice: order.totalPrice,
        formattedPrice: order.formattedPrice,
        paymentStatus: order.paymentStatus || 'pending',
        deliveryStatus: order.deliveryStatus || 'pending',
        orderStatus: order.orderStatus || 'pending',
        costumer: {
          name: order.costumer.name,
          email: order.costumer.email,
          phone: order.costumer.phone,
          cpf: order.costumer.cpf,
          address: {
            cep: order.costumer.address.cep,
            number: order.costumer.address.number,
            complement: order.costumer.address.complement,
            neighborhood: order.costumer.address.neighborhood,
            city: order.costumer.address.city,
            state: order.costumer.address.state,
            street: order.costumer.address.street,
          },
          userGoGetIt: order.costumer.userGoGetIt,
        },
        freight: order.freight,
      };
      if (order.id) data.id = order.id;
      if (order.orderNumber) data.orderNumber = order.orderNumber;
      return JSON.stringify(data);
    } catch (err) {
      console.error('parseOrder error: ', err);
      return order;
    }
  };

  // Será usado quando o cliente tiver seu próprio login e não precisará mais passar pela verificação (por isso não foi removido);
  const getOrder = async (id) => {
    const error = {
      message: 'Erro ao buscar o pedido',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      const url = `${API_URL}/orders/number/${id}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();

      return {
        message: 'Pedido encontrado com sucesso',
        status: true,
        data,
      };
    } catch (err) {
      console.error('Error get order: ', err);
      router.push('/');
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  const addOrder = async (order) => {
    const error = {
      message: 'Erro ao concluir o pedido',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      const url = `${API_URL}/orders`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: parseOrder(order),
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      const data = await response.json();

      return {
        message: 'Pedido realizado com sucesso',
        status: true,
        data,
      };
    } catch (err) {
      console.error('Error add order: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  const editOrder = async (order) => {
    const error = {
      message: 'Erro ao editar o pedido',
      status: false,
    };
    if (isRequestOngoing.value) return { stopped: true };

    isRequestOngoing.value = true;

    try {
      if (!order.id) throw error;
      const url = `${API_URL}/orders/${order.id}`;
      const response = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: parseOrder(order),
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Network response was not ok');
      }

      await response.json();
      await initOrders();

      return {
        message: 'Pedido editado com sucesso',
        status: true,
      };
    } catch (err) {
      console.error('Error edit order: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  const fetchVerifyOrderNumberByCpf = async (costumerCpf, orderNumber) => {
    const error = {
      message: 'CPF/Número do pedido inválido',
      status: false,
    };

    if (isRequestOngoing.value) return { stopped: true };
    isRequestOngoing.value = true;

    try {
      if (!costumerCpf || !orderNumber) throw error;
      costumerCpf = costumerCpf.replace(/\D/g, '');

      const url = `${API_URL}/orders/verify/${orderNumber}?cpf=${costumerCpf}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw error;
      }

      return {
        message: 'Cliente confirmado',
        status: true,
        data: addValuesToOrder(data),
      };
    } catch (err) {
      console.error('Error fetchVerifyOrderNumberByCpf: ', err);
      return error;
    } finally {
      isRequestOngoing.value = false;
    }
  };

  return {
    fetchVerifyOrderNumberByCpf,
    orders,
    hasError,
    rawOrders,
    initOrders,
    addOrder,
    editOrder,
    loadingOrders,
    isRequestOngoing,
    getOrder,
  };
});
