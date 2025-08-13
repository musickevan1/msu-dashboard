#!/usr/bin/env node

// Simple script to test email functionality
// Usage: node scripts/test-email.js [digest|due-soon] [email]

const email = process.argv[3] || 'evanmusick.dev@gmail.com'
const type = process.argv[2] || 'digest'

if (!['digest', 'due-soon'].includes(type)) {
  console.error('Usage: node scripts/test-email.js [digest|due-soon] [email]')
  process.exit(1)
}

const testEmail = async () => {
  try {
    console.log(`🧪 Testing ${type} email to ${email}...`)
    
    const response = await fetch('http://localhost:3000/api/test-email', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ type, email })
    })

    const result = await response.json()
    
    if (result.success) {
      console.log('✅ Email sent successfully!')
      console.log('📧 Check your inbox for the test email')
      if (result.result?.id) {
        console.log(`📨 Resend ID: ${result.result.id}`)
      }
    } else {
      console.error('❌ Failed to send email:', result.error)
    }
  } catch (error) {
    console.error('❌ Error:', error.message)
    console.log('\n💡 Make sure your development server is running:')
    console.log('   npm run dev')
  }
}

testEmail()