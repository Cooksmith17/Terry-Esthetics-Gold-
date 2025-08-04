# Terry Esthetics - Modern Gift Shop Website

A complete, modern, and interactive website for Terry Esthetics gift shop built with **Tailwind CSS** and **EmailJS**.

## 🌟 Features

- **Modern, Responsive Design**: Beautiful UI that works on desktop, tablet, and mobile
- **Complete Product Catalog**: Organized categories for Stanley cups, jewelry, budgeting tools, fashion, and more
- **Contact Form Integration**: Working contact forms using EmailJS (no backend required)
- **Newsletter Subscription**: Email collection for marketing
- **Interactive Elements**: Product filters, smooth animations, modern interactions
- **SEO Optimized**: Proper meta tags, Open Graph, and Twitter Cards
- **Accessibility**: WCAG compliant with proper focus states and keyboard navigation

## 🛒 Shopping Cart System

The website includes a comprehensive shopping cart system that allows customers to:

1. **Add Products**: Click "Add to Cart" on any product
2. **View Cart**: Click the cart icon in navigation to see items
3. **Manage Items**: Increase/decrease quantities or remove items
4. **Submit Inquiry**: Fill out a form to request pricing and availability
5. **Email Integration**: Cart contents are sent via EmailJS to the business owner

### How the Cart Works
- Items are stored in localStorage (client-side)
- No payment processing - this is an inquiry-based system
- Perfect for businesses that provide custom quotes
- Cart persists across page visits until cleared

## 📁 Project Structure

```
Terry-Esthetics/
├── index.html              # Homepage
├── shop.html               # Products/Shop page
├── about.html              # About us page
├── contact.html            # Contact page with form
├── css/
│   └── styles.css          # Custom CSS with Tailwind directives
├── js/
│   └── main.js             # JavaScript functionality
├── assets/
│   ├── images/             # Product and brand images
│   └── icons/              # Social media icons
└── README.md               # This file
```

## 🚀 Quick Start

1. **Clone or Download** the project files
2. **Open `index.html`** in your web browser
3. **Configure EmailJS** (see setup instructions below)
4. **Replace placeholder images** with your actual product images
5. **Customize content** to match your brand

## 📧 EmailJS Setup (REQUIRED)

The cart functionality and contact forms require EmailJS to work. Follow these steps:

### 1. Create EmailJS Account
1. Go to [EmailJS.com](https://www.emailjs.com/)
2. Sign up for a free account
3. Verify your email address

### 2. Set up Email Service
1. In EmailJS dashboard, go to "Email Services"
2. Click "Add New Service"
3. Choose your email provider (Gmail, Outlook, etc.)
4. Follow the setup instructions
5. Note down your **Service ID**

### 3. Create Email Template
Create a template for cart inquiries with these variables:
```
Subject: New Cart Inquiry from {{customer_name}}

Customer Details:
Name: {{customer_name}}
Email: {{customer_email}}
Phone: {{customer_phone}}
Date: {{inquiry_date}} at {{inquiry_time}}

Cart Items:
{{cart_items}}

Total Items: {{total_items}}

Special Requests:
{{special_requests}}
```

Note down your **Template ID**.

### 4. Get Public Key
1. Go to "Account" section in EmailJS
2. Find your **Public Key**

### 5. Update Configuration
⚠️ **IMPORTANT**: Edit `js/main.js` and update the EmailJS configuration:

```javascript
const EMAILJS_CONFIG = {
    serviceID: 'service_xxxxxxx',     // Replace with your actual Service ID
    templateID: 'template_xxxxxxx',   // Replace with your actual Template ID
    publicKey: 'xxxxxxxxxxxxxxxxx'   // Replace with your actual Public Key
};
```

**Without this configuration, the inquiry system will not work and users will see error messages.**

### 6. Test the System
1. Add items to cart
2. Click cart icon and submit inquiry
3. Check if email is received

## 🎨 Customization

### Colors & Branding
The website uses a feminine color palette defined in Tailwind config:
- **Primary Pink**: `#ec4899`
- **Beige**: `#F5F5DC`
- **Light Pink**: `#FFB6C1`
- **Mint**: `#98FB98`
- **Soft Gray**: `#F8F8F8`

To change colors, edit the Tailwind config in each HTML file or modify `css/styles.css`.

### Content Updates
1. **Company Information**: Update contact details in all HTML files
2. **Product Catalog**: Modify product cards in `shop.html`
3. **About Page**: Customize mission, vision, and values in `about.html`
4. **Social Media Links**: Update social media URLs in navigation and footer

### Images
Replace placeholder images in the `assets/images/` folder:
- ✅ **Logo**: Already using `assets/icons/logo.svg` - Your company logo is active!
- Product images for each category
- Team member photos for about page  
- Background images for hero sections

## 🛍️ Product Categories

The shop includes these organized categories:

### 🥤 Cups & Drinkware
- 500ml & 600ml glass cups
- Stanley flip straw cups
- Quencher tumbler Stanley cups
- Various tumblers

### 💍 Jewelry
- Gold/silver necklaces
- Anklets and bracelets
- Earrings and rings
- Chunky bangles

### 📚 Budgeting Tools
- Weekly planners
- 30 & 100 envelope saving challenges
- Budget binders

### 👗 Fashion & Accessories
- Fashion sunglasses
- Photochromic glasses
- Scrunchies and hair clips

### 🎁 Beauty & Lifestyle
- Scented candles
- Lip gloss
- Gift boxes and jewelry boxes

### 📷 Cameras & Travel
- Instax Mini 12 cameras
- Film sheets
- Passport covers
- Stanley lunch bags

## 💻 Technical Details

### Technologies Used
- **HTML5**: Semantic markup
- **Tailwind CSS**: Utility-first CSS framework
- **Vanilla JavaScript**: No dependencies
- **EmailJS**: Contact form functionality
- **Font Awesome**: Icons

### Browser Support
- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers

### Performance
- Optimized images (recommend WebP format)
- Minimal JavaScript dependencies
- CDN-based resources for fast loading

## 📱 Mobile Responsive

The website is fully responsive with:
- Mobile-first design approach
- Touch-friendly interface
- Optimized navigation for small screens
- Responsive product grids

## 🔧 Deployment

### Static Hosting (Recommended)
Deploy to any static hosting service:
- **Netlify**: Drag and drop deployment
- **Vercel**: GitHub integration
- **GitHub Pages**: Free hosting
- **Surge.sh**: Simple command-line deployment

### Steps for Netlify:
1. Zip your project folder
2. Go to [Netlify.com](https://netlify.com)
3. Drag and drop your zip file
4. Your site is live!

## 🎯 SEO Features

- Meta descriptions for all pages
- Open Graph tags for social sharing
- Twitter Card support
- Semantic HTML structure
- Image alt attributes
- Proper heading hierarchy

## 🔒 Security & Privacy

- No backend required (static site)
- EmailJS handles form submissions securely
- No sensitive data stored client-side
- HTTPS recommended for production

## 🐛 Troubleshooting

### Contact Form Not Working
1. Check EmailJS configuration in `js/main.js`
2. Verify your EmailJS service is active
3. Check browser console for errors
4. Ensure EmailJS script is loading

### Styling Issues
1. Check if Tailwind CSS is loading
2. Clear browser cache
3. Verify custom CSS doesn't conflict

### Mobile Menu Not Working
1. Check JavaScript console for errors
2. Ensure Font Awesome icons are loading
3. Verify mobile menu JavaScript is initialized

## 📞 Support

For questions or customization help:
- Email: terrysestheticszw@gmail.com
- Phone: +263 71 976 9632

## 📄 License

This project is created for Terry Esthetics. All rights reserved.

---

**Terry Esthetics** - *Personalized Perfection, Always* 🎁 