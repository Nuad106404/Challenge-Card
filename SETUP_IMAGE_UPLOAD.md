# Image Upload Feature Setup Guide

This guide covers the setup required to enable the image upload feature for cards.

## Overview

The image upload feature allows admins to create cards by uploading images instead of manually entering text. This is a **second method** for card creation - the existing manual card creation flow remains unchanged.

## Backend Setup (NestJS)

### 1. Install Required Dependencies

```bash
cd apps/api
npm install @nestjs/platform-express multer sharp
npm install -D @types/multer
```

### 2. Create Upload Directory

```bash
sudo mkdir -p /var/www/challenge-cards/uploads/cards
sudo chown -R $USER:$USER /var/www/challenge-cards/uploads
sudo chmod -R 755 /var/www/challenge-cards/uploads
```

### 3. Environment Variables

Ensure your `.env` file has the correct `API_BASE_URL`:

```env
API_BASE_URL=http://localhost:3001/api
# Or for production:
# API_BASE_URL=https://api.yourdomain.com/api
```

### 4. Update MongoDB Schema

The Card schema has been updated with optional fields:
- `contentSource`: 'manual' | 'image' (default: 'manual')
- `imageUrl`: string (optional)
- `imageMeta`: { width, height, size, mime } (optional)

**No migration needed** - existing cards will continue to work with `contentSource: 'manual'`.

## Frontend Setup (Next.js Admin Panel)

### 1. No Additional Dependencies Required

The admin panel uses built-in Next.js features and existing dependencies.

### 2. New Routes

- `/cards/upload-image` - Upload image card page

## Nginx Configuration

### 1. Add Upload Location Block

Add the following to your Nginx configuration (already created in `nginx/conf.d/uploads.conf`):

```nginx
location /uploads/ {
    alias /var/www/challenge-cards/uploads/;
    autoindex off;
    add_header Cache-Control "public, max-age=31536000, immutable";
    add_header X-Content-Type-Options "nosniff";
    
    location ~* \.(jpg|jpeg|png|webp)$ {
        try_files $uri =404;
    }
}
```

### 2. Reload Nginx

```bash
sudo nginx -t
sudo systemctl reload nginx
```

## API Endpoints

### Upload Image
```
POST /api/admin/uploads/card-image
Authorization: Bearer <token>
Content-Type: multipart/form-data

Form field: "file" (image file)

Response:
{
  "url": "https://api.example.com/uploads/cards/1234567890_abc123.jpg",
  "path": "/var/www/challenge-cards/uploads/cards/1234567890_abc123.jpg",
  "mime": "image/jpeg",
  "size": 123456,
  "width": 1920,
  "height": 1080
}
```

### Create Image Card
```
POST /api/admin/cards/image
Authorization: Bearer <token>
Content-Type: application/json

Body:
{
  "packId": "pack_id_here",
  "type": "question",
  "tags": ["fun", "party"],
  "difficulty": "medium",
  "ageRating": "all",
  "status": "draft",
  "imageUrl": "https://api.example.com/uploads/cards/1234567890_abc123.jpg",
  "imageMeta": {
    "width": 1920,
    "height": 1080,
    "size": 123456,
    "mime": "image/jpeg"
  }
}
```

## File Validation

- **Allowed types**: JPG, JPEG, PNG, WebP
- **Max file size**: 5MB
- **Filename format**: `<timestamp>_<random>.<ext>`
- **Security**: Path traversal prevention, type validation

## Usage in Admin Panel

1. Navigate to **Cards** page
2. Click **"📤 Upload Card Image"** button
3. Select an image file (JPG, PNG, or WebP)
4. Click **"Upload Image"**
5. Fill in card details (pack, type, tags, etc.)
6. Click **"Create Card"**

## Card List Display

- **Manual cards**: Show text content (EN/TH)
- **Image cards**: Show thumbnail preview with dimensions
- Both types can be filtered and managed the same way

## Security Considerations

1. **Authentication**: All upload endpoints require JWT authentication
2. **Authorization**: Only admin/editor roles can upload
3. **File validation**: Type and size checks on both client and server
4. **Path security**: Multer prevents path traversal attacks
5. **Static serving**: Nginx only serves image files from uploads directory

## Troubleshooting

### Upload fails with "No file uploaded"
- Check that form field name is "file"
- Verify Content-Type is multipart/form-data

### Images not accessible via URL
- Check Nginx configuration is loaded
- Verify upload directory permissions
- Check file exists at expected path

### "Cannot find module 'sharp'" error
- Run `npm install sharp` in apps/api directory
- Rebuild the application

## Production Deployment

1. Create upload directory on VPS:
   ```bash
   sudo mkdir -p /var/www/challenge-cards/uploads/cards
   sudo chown -R www-data:www-data /var/www/challenge-cards/uploads
   sudo chmod -R 755 /var/www/challenge-cards/uploads
   ```

2. Update Nginx configuration with uploads.conf

3. Set correct API_BASE_URL in production .env

4. Restart API service:
   ```bash
   pm2 restart challenge-cards-api
   ```

5. Test upload functionality through admin panel

## Notes

- Manual card creation flow is **completely unchanged**
- Image cards and manual cards coexist in the same database
- Image cards have `contentSource: 'image'`, manual cards have `contentSource: 'manual'`
- The `text` field for image cards is an empty object `{}`
- Uploaded images are permanent - no automatic cleanup (implement separately if needed)
