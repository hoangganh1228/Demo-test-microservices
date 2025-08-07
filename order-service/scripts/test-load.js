const axios = require('axios');

// Cấu hình test
const ORDER_SERVICE_URL = 'http://localhost:3004';
const TOTAL_ORDERS = 1000; // Số lượng đơn hàng muốn tạo
const CONCURRENT_REQUESTS = 1000; // Số request gửi đồng thời
const DELAY_BETWEEN_BATCHES = 1000; // Delay giữa các batch (ms)

// Fake data để tạo đơn hàng
const fakeCustomers = [
  { id: 'cust1', name: 'Nguyễn Văn CC', email: 'nguyenvana@email.com' },
  { id: 'cust2', name: 'Trần Thị BB', email: 'tranthib@email.com' },
  { id: 'cust3', name: 'Lê Văn CDD', email: 'levanc@email.com' },
  { id: 'cust4', name: 'Phạm Thị DD', email: 'phamthid@email.com' },
  { id: 'cust5', name: 'Hoàng Văn EE', email: 'hoangvane@email.com' }
];

const fakeProducts = [
  { id: 'prod1', name: 'iPhone 15', price: 25000000 },
  { id: 'prod2', name: 'Samsung Galaxy S24', price: 20000000 },
  { id: 'prod3', name: 'MacBook Air M2', price: 30000000 },
  { id: 'prod4', name: 'iPad Pro', price: 25000000 },
  { id: 'prod5', name: 'AirPods Pro', price: 6000000 }
];

// Hàm tạo đơn hàng ngẫu nhiên
function generateRandomOrder() {
  const customer = fakeCustomers[Math.floor(Math.random() * fakeCustomers.length)];
  const numberOfItems = Math.floor(Math.random() * 3) + 1; // 1-3 sản phẩm
  const items = [];

  for (let i = 0; i < numberOfItems; i++) {
    const product = fakeProducts[Math.floor(Math.random() * fakeProducts.length)];
    const quantity = Math.floor(Math.random() * 3) + 1; // 1-3 số lượng
    
    items.push({
      productId: product.id,
      productName: product.name,
      quantity: quantity,
      price: product.price
    });
  }

  return {
    customerId: customer.id,
    customerEmail: customer.email,
    customerName: customer.name,
    items: items
  };
}

// Hàm gửi một đơn hàng
async function createSingleOrder(orderData, orderIndex) {
  try {
    const startTime = Date.now();
    
    const response = await axios.post(`${ORDER_SERVICE_URL}/orders`, orderData, {
      timeout: 10000 // 10 seconds timeout
    });
    
    const endTime = Date.now();
    const duration = endTime - startTime;
    
    console.log(`✅ Đơn hàng ${orderIndex + 1} được tạo thành công - Thời gian: ${duration}ms`);
    console.log(`   📦 Order ID: ${response.data.data.id}`);
    console.log(`   👤 Customer: ${orderData.customerName}`);
    console.log(`   💰 Total: ${response.data.data.totalAmount.toLocaleString('vi-VN')} VND`);
    
    return {
      success: true,
      orderId: response.data.data.id,
      duration: duration
    };
  } catch (error) {
    console.error(`❌ Lỗi tạo đơn hàng ${orderIndex + 1}:`, error.message);
    return {
      success: false,
      error: error.message,
      duration: 0
    };
  }
}

// Hàm delay
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Hàm main để chạy load test
async function runLoadTest() {
  console.log('🚀 BẮT ĐẦU LOAD TEST');
  console.log(`📊 Tổng số đơn hàng: ${TOTAL_ORDERS}`);
  console.log(`⚡ Số request đồng thời: ${CONCURRENT_REQUESTS}`);
  console.log(`⏱️  Delay giữa các batch: ${DELAY_BETWEEN_BATCHES}ms`);
  console.log('=' .repeat(50));

  const startTime = Date.now();
  let successCount = 0;
  let errorCount = 0;
  let totalDuration = 0;

  // Chia thành các batch để không overwhelm server
  for (let batch = 0; batch < Math.ceil(TOTAL_ORDERS / CONCURRENT_REQUESTS); batch++) {
    const batchStart = batch * CONCURRENT_REQUESTS;
    const batchEnd = Math.min(batchStart + CONCURRENT_REQUESTS, TOTAL_ORDERS);
    const batchSize = batchEnd - batchStart;

    console.log(`\n📦 BATCH ${batch + 1}: Đang tạo ${batchSize} đơn hàng (${batchStart + 1}-${batchEnd})...`);

    // Tạo promises cho batch hiện tại
    const batchPromises = [];
    for (let i = batchStart; i < batchEnd; i++) {
      const orderData = generateRandomOrder();
      batchPromises.push(createSingleOrder(orderData, i));
    }

    // Chờ tất cả requests trong batch hoàn thành
    const batchResults = await Promise.all(batchPromises);

    // Thống kê kết quả batch
    const batchSuccess = batchResults.filter(r => r.success).length;
    const batchErrors = batchResults.filter(r => !r.success).length;
    const batchAvgDuration = batchResults
      .filter(r => r.success)
      .reduce((sum, r) => sum + r.duration, 0) / batchSuccess || 0;

    successCount += batchSuccess;
    errorCount += batchErrors;
    totalDuration += batchResults.reduce((sum, r) => sum + r.duration, 0);

    console.log(`   ✅ Thành công: ${batchSuccess}/${batchSize}`);
    console.log(`   ❌ Lỗi: ${batchErrors}/${batchSize}`);
    console.log(`   ⏱️  Thời gian trung bình: ${batchAvgDuration.toFixed(0)}ms`);

    // Delay trước batch tiếp theo (trừ batch cuối)
    if (batch < Math.ceil(TOTAL_ORDERS / CONCURRENT_REQUESTS) - 1) {
      console.log(`⏳ Chờ ${DELAY_BETWEEN_BATCHES}ms trước batch tiếp theo...`);
      await delay(DELAY_BETWEEN_BATCHES);
    }
  }

  const endTime = Date.now();
  const totalTestTime = endTime - startTime;

  // Báo cáo kết quả cuối cùng
  console.log('\n' + '='.repeat(50));
  console.log('📈 KẾT QUẢ LOAD TEST:');
  console.log(`⏱️  Tổng thời gian test: ${totalTestTime.toLocaleString()}ms (${(totalTestTime/1000).toFixed(1)}s)`);
  console.log(`✅ Đơn hàng thành công: ${successCount}/${TOTAL_ORDERS} (${((successCount/TOTAL_ORDERS)*100).toFixed(1)}%)`);
  console.log(`❌ Đơn hàng lỗi: ${errorCount}/${TOTAL_ORDERS} (${((errorCount/TOTAL_ORDERS)*100).toFixed(1)}%)`);
  console.log(`🚀 Throughput: ${(successCount/(totalTestTime/1000)).toFixed(1)} orders/second`);
  console.log(`⏱️  Thời gian trung bình mỗi request: ${(totalDuration/TOTAL_ORDERS).toFixed(0)}ms`);
  console.log('='.repeat(50));
}

// Kiểm tra kết nối trước khi chạy test
// async function checkConnection() {
//   try {
//     console.log('🔍 Kiểm tra kết nối Order Service...');
//     const response = await axios.get(`${ORDER_SERVICE_URL}/orders`, { timeout: 5000 });
//     console.log('✅ Order Service đang hoạt động!');
//     return true;
//   } catch (error) {
//     console.error('❌ Không thể kết nối Order Service:', error.message);
//     console.error('💡 Hãy đảm bảo Order Service đang chạy trên http://localhost:3004');
//     return false;
//   }
// }

// Chạy chương trình
async function main() {
  console.log('🎯 RABBITMQ LOAD TEST DEMO');
  console.log('Tạo nhiều đơn hàng để test queue processing\n');

  // Kiểm tra kết nối trước
  // const isConnected = await checkConnection();
  // if (!isConnected) {
  //   process.exit(1);
  // }

  // Hỏi người dùng có muốn tiếp tục không
  console.log('\n⚠️  CẢNH BÁO: Script này sẽ tạo ra nhiều đơn hàng và message trong RabbitMQ');
  console.log('Press Ctrl+C to cancel or wait 5 seconds to continue...\n');
  
  await delay(5000);
  
  await runLoadTest();
  
  console.log('\n🏁 HOÀN THÀNH LOAD TEST!');
  console.log('💡 Bây giờ hãy kiểm tra logs của Notification Service để xem queue processing');
}

// Xử lý Ctrl+C
process.on('SIGINT', () => {
  console.log('\n\n🛑 Load test bị dừng bởi người dùng');
  process.exit(0);
});

// Chạy main function
main().catch(error => {
  console.error('💥 Lỗi nghiêm trọng:', error);
  process.exit(1);
});