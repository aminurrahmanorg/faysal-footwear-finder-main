# Hrope Star Trading — UAE Electronics Store Rebrand

## Goal
Transform the current fashion storefront into **Hrope Star Trading**, a modern UAE electronics and gadgets shop with a crisp red-and-white retail identity. Existing store operations, checkout, admin tools, and WhatsApp features remain intact.

## Storefront redesign
- Replace the blush luxury styling with a high-contrast white, red, charcoal, and cool-gray visual system.
- Use modern sans-serif typography, compact product layouts, precise borders, and restrained motion suited to electronics retail.
- Refresh the home page, navigation, category tiles, product cards, shop filters, footer, reviews, cart, product details, and customer-facing supporting pages.
- Keep English and Arabic layouts responsive, including RTL behavior.

## Electronics catalog
- Replace the current bag/shoe sample catalog with electronics such as smartphones, laptops, audio, smartwatches, gaming, cameras, accessories, and home electronics.
- Replace fallback category and promotional imagery with cohesive electronics imagery.
- Change product option language from fashion sizing to electronics-relevant variants such as storage, model, color, or configuration where the existing data structure permits.
- Preserve products already managed through the admin panel, while updating storefront fallbacks and defaults.

## UAE localization
- Replace customer-facing Kuwait references with UAE references.
- Change storefront currency labels from KWD to AED.
- Update delivery, cash-on-delivery, search, authenticity, warranty, newsletter, empty-state, and review wording in English and Arabic.
- Replace Kuwaiti city examples in purchase notifications with Dubai, Abu Dhabi, Sharjah, Ajman, and other UAE locations.

## Brand and metadata
- Use **Hrope Star Trading** throughout visible brand copy and page metadata.
- Update the page title, description, social sharing text, structured store information, and image alt text for UAE electronics.
- Keep contact details driven by existing settings; do not invent a phone number, address, or opening hours.

## Technical scope
- Update semantic color and font tokens in the global design system and Tailwind configuration.
- Update customer-facing React pages, shared storefront components, translations, and fallback product data.
- Add locally stored electronics image assets for the home page and fallback catalog; no externally hotlinked images.
- Do not alter order workflows, admin permissions, WhatsApp Cloud API behavior, or database structure.

## Verification
- Check the home, shop, product, cart, wishlist, and checkout views on desktop and mobile.
- Confirm English and Arabic wording, AED labels, image loading, RTL layout, navigation, and storefront interactions.
- Confirm the preview builds without errors and no prominent bag, shoe, Kuwait, or KWD wording remains on customer-facing pages.
