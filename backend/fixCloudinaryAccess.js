import dotenv from 'dotenv';
import { v2 as cloudinary } from 'cloudinary';
import mongoose from 'mongoose';
import Lawyer from './models/Lawyer.js';

// Load environment variables
dotenv.config();

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch((err) => {
    console.error('❌ MongoDB connection error:', err);
    process.exit(1);
  });

const fixCloudinaryAccess = async () => {
  try {
    console.log('\n🔧 Fixing Cloudinary Access for Lawyer Documents...\n');
    
    // Get all lawyers with documents
    const lawyers = await Lawyer.find({ 
      'verificationDocuments.0': { $exists: true } 
    });
    
    console.log(`📋 Found ${lawyers.length} lawyers with documents\n`);
    
    if (lawyers.length === 0) {
      console.log('✨ No documents to fix!');
      process.exit(0);
    }
    
    let fixedCount = 0;
    let errorCount = 0;
    
    for (const lawyer of lawyers) {
      console.log(`\n👨‍⚖️ Processing lawyer: ${lawyer.userId}`);
      console.log(`   Documents: ${lawyer.verificationDocuments.length}`);
      
      for (let i = 0; i < lawyer.verificationDocuments.length; i++) {
        const doc = lawyer.verificationDocuments[i];
        const url = doc.documentUrl;
        
        console.log(`\n   📄 Document ${i + 1}: ${doc.documentType}`);
        console.log(`   🔗 URL: ${url}`);
        
        try {
          // Extract public_id from URL
          // URL format: https://res.cloudinary.com/cloud_name/image/upload/v123/folder/filename.ext
          const urlParts = url.split('/');
          const folderAndFile = urlParts.slice(-2).join('/').replace(/\.[^/.]+$/, ''); // Remove extension
          const publicId = `legalease/lawyer-documents/${folderAndFile.split('/').pop()}`;
          
          console.log(`   🔑 Public ID: ${publicId}`);
          
          // Update access mode to public using the explicit method
          const result = await cloudinary.api.update(publicId, {
            access_mode: 'public',
            resource_type: 'raw' // For PDFs
          }).catch(async (err) => {
            // If 'raw' fails, try 'image'
            if (err.error?.http_code === 404) {
              return await cloudinary.api.update(publicId, {
                access_mode: 'public',
                resource_type: 'image'
              });
            }
            throw err;
          });
          
          console.log(`   ✅ Fixed! Now public`);
          fixedCount++;
          
        } catch (error) {
          console.error(`   ❌ Error fixing document:`, error.message);
          errorCount++;
          
          // If the resource doesn't exist in Cloudinary, we might need to re-upload
          if (error.error?.http_code === 404) {
            console.log(`   ⚠️  Document not found in Cloudinary. It may need to be re-uploaded.`);
          }
        }
      }
    }
    
    console.log('\n' + '='.repeat(60));
    console.log('📊 Summary:');
    console.log(`   ✅ Fixed: ${fixedCount} documents`);
    console.log(`   ❌ Errors: ${errorCount} documents`);
    console.log('='.repeat(60) + '\n');
    
    if (errorCount > 0) {
      console.log('⚠️  Some documents could not be fixed.');
      console.log('   Solution: Delete and re-upload those documents.\n');
    } else {
      console.log('✨ All documents are now publicly accessible!\n');
    }
    
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ Script failed:', error);
    process.exit(1);
  }
};

// Run the fix
fixCloudinaryAccess();
