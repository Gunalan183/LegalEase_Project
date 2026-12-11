import axios from 'axios';

const BASE_URL = 'http://localhost:5000/api';

async function testAppointmentFlow() {
  try {
    console.log('🧪 Testing Appointment Booking Flow\n');

    // 1. Login as client
    console.log('1️⃣ Logging in as client...');
    const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'testclient@legalease.dev',
      password: 'password123'
    });
    
    const clientToken = loginResponse.data.data.token;
    console.log('   ✅ Client logged in successfully');
    console.log('   Token:', clientToken.substring(0, 20) + '...\n');

    // 2. Get verified lawyers
    console.log('2️⃣ Fetching verified lawyers...');
    const lawyersResponse = await axios.get(`${BASE_URL}/lawyers`);
    const lawyers = lawyersResponse.data.data.lawyers;
    
    console.log(`   ✅ Found ${lawyers.length} verified lawyers`);
    
    if (lawyers.length === 0) {
      console.log('   ❌ No lawyers found. Run seedLawyers.js first.');
      return;
    }

    const testLawyer = lawyers[0];
    console.log('   📋 Test Lawyer:', testLawyer.userId.fullName);
    console.log('   📧 Email:', testLawyer.userId.email);
    console.log('   💰 Fee: ₹' + testLawyer.consultationFee);
    console.log('   🎯 Lawyer User ID:', testLawyer.userId._id);
    console.log('   📅 Available Days:', testLawyer.availability?.days?.join(', ') || 'Not set');
    console.log('   ⏰ Time Slots:', testLawyer.availability?.timeSlots?.length || 0, '\n');

    // 3. Get available time slots
    const testDate = '2026-12-15';
    console.log('3️⃣ Checking availability for', testDate, '...');
    
    const availabilityResponse = await axios.get(
      `${BASE_URL}/appointments/availability/${testLawyer.userId._id}/${testDate}`
    );
    
    const availableSlots = availabilityResponse.data.data.availableSlots;
    console.log(`   ✅ Found ${availableSlots.length} available slots`);
    
    if (availableSlots.length === 0) {
      console.log('   ⚠️  No slots available for this date\n');
      return;
    }

    availableSlots.forEach((slot, index) => {
      console.log(`   ${index + 1}. ${slot.start} - ${slot.end}`);
    });
    console.log('');

    // 4. Book appointment
    console.log('4️⃣ Booking appointment...');
    
    const appointmentData = {
      lawyerId: testLawyer.userId._id,
      appointmentDate: testDate,
      timeSlot: {
        start: availableSlots[0].start,
        end: availableSlots[0].end
      },
      consultationType: testLawyer.consultationModes?.[0] || 'Video Call',
      reason: 'Need legal consultation for property dispute',
      notes: 'Urgent matter - possible boundary encroachment'
    };

    console.log('   📝 Appointment Details:');
    console.log('      - Lawyer ID:', appointmentData.lawyerId);
    console.log('      - Date:', appointmentData.appointmentDate);
    console.log('      - Time:', appointmentData.timeSlot.start, '-', appointmentData.timeSlot.end);
    console.log('      - Type:', appointmentData.consultationType);
    console.log('      - Reason:', appointmentData.reason);

    const bookingResponse = await axios.post(
      `${BASE_URL}/appointments`,
      appointmentData,
      {
        headers: {
          'Authorization': `Bearer ${clientToken}`
        }
      }
    );

    const appointment = bookingResponse.data.data.appointment;
    console.log('\n   ✅ Appointment booked successfully!');
    console.log('   🎫 Appointment ID:', appointment._id);
    console.log('   📊 Status:', appointment.status);
    console.log('   👤 Client:', appointment.clientId.fullName);
    console.log('   👨‍⚖️ Lawyer:', appointment.lawyerId.fullName);
    console.log('   💵 Fee: ₹' + appointment.fee);

    // 5. Get client's appointments
    console.log('\n5️⃣ Fetching client appointments...');
    const appointmentsResponse = await axios.get(
      `${BASE_URL}/appointments`,
      {
        headers: {
          'Authorization': `Bearer ${clientToken}`
        }
      }
    );

    const appointments = appointmentsResponse.data.data.appointments;
    console.log(`   ✅ Found ${appointments.length} appointment(s)`);
    
    appointments.forEach((apt, index) => {
      console.log(`   ${index + 1}. ${apt.lawyerId.fullName} - ${new Date(apt.appointmentDate).toLocaleDateString()} - ${apt.status}`);
    });

    console.log('\n✨ All tests passed successfully!\n');

  } catch (error) {
    console.error('\n❌ Error during test:');
    if (error.response) {
      console.error('   Status:', error.response.status);
      console.error('   Message:', error.response.data?.message || error.message);
      console.error('   Data:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error('   Error:', error.message);
    }
    console.error('');
  }
}

testAppointmentFlow();
