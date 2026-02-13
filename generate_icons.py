from PIL import Image, ImageDraw, ImageFilter
import os

def create_weather_icon(size):
    """Create a weather app icon with gradient background and weather elements"""
    
    # Create image with gradient background
    img = Image.new('RGB', (size, size))
    draw = ImageDraw.Draw(img)
    
    # Create gradient background
    for y in range(size):
        # Calculate color for this row
        ratio = y / size
        r = int(102 + (240 - 102) * ratio)  # 667eea to f093fb
        g = int(126 + (147 - 126) * ratio)
        b = int(234 + (251 - 234) * ratio)
        
        draw.rectangle([(0, y), (size, y + 1)], fill=(r, g, b))
    
    # Scale factor for different sizes
    scale = size / 512
    
    # Draw sun (top left)
    sun_center = (int(180 * scale), int(180 * scale))
    sun_radius = int(80 * scale)
    
    # Sun glow
    for i in range(5):
        glow_radius = sun_radius + (i * int(10 * scale))
        alpha = 50 - (i * 10)
        draw.ellipse(
            [sun_center[0] - glow_radius, sun_center[1] - glow_radius,
             sun_center[0] + glow_radius, sun_center[1] + glow_radius],
            fill=(251, 191, 36)
        )
    
    # Sun core
    draw.ellipse(
        [sun_center[0] - sun_radius, sun_center[1] - sun_radius,
         sun_center[0] + sun_radius, sun_center[1] + sun_radius],
        fill=(251, 191, 36)
    )
    
    # Sun rays
    ray_length = int(30 * scale)
    ray_width = int(8 * scale)
    for i in range(8):
        import math
        angle = (math.pi * 2 / 8) * i
        x1 = sun_center[0] + math.cos(angle) * (sun_radius + int(20 * scale))
        y1 = sun_center[1] + math.sin(angle) * (sun_radius + int(20 * scale))
        x2 = sun_center[0] + math.cos(angle) * (sun_radius + int(20 * scale) + ray_length)
        y2 = sun_center[1] + math.sin(angle) * (sun_radius + int(20 * scale) + ray_length)
        draw.line([(x1, y1), (x2, y2)], fill=(251, 191, 36), width=ray_width)
    
    # Draw cloud (center-bottom)
    cloud_y = int(300 * scale)
    cloud_x = int(256 * scale)
    
    # Cloud puffs
    cloud_positions = [
        (cloud_x, cloud_y, int(60 * scale)),
        (cloud_x - int(46 * scale), cloud_y + int(10 * scale), int(50 * scale)),
        (cloud_x + int(44 * scale), cloud_y + int(10 * scale), int(50 * scale)),
        (cloud_x, cloud_y + int(30 * scale), int(55 * scale)),
    ]
    
    for x, y, r in cloud_positions:
        draw.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255))
    
    # Draw raindrops
    drop_positions = [
        (int(220 * scale), int(380 * scale)),
        (int(250 * scale), int(400 * scale)),
        (int(280 * scale), int(380 * scale)),
        (int(310 * scale), int(400 * scale)),
    ]
    
    for x, y in drop_positions:
        # Simple raindrop shape
        drop_size = int(12 * scale)
        draw.ellipse([x - drop_size//2, y, x + drop_size//2, y + drop_size * 2],
                    fill=(96, 165, 250))
    
    # Apply slight blur for smoother look
    if size >= 192:
        img = img.filter(ImageFilter.SMOOTH)
    
    return img

def generate_all_icons():
    """Generate all required icon sizes"""
    sizes = [48, 72, 96, 144, 192, 512]
    output_dir = "www"
    
    # Create output directory if it doesn't exist
    if not os.path.exists(output_dir):
        os.makedirs(output_dir)
    
    for size in sizes:
        print(f"Generating {size}x{size} icon...")
        icon = create_weather_icon(size)
        icon.save(os.path.join(output_dir, f"icon-{size}.png"), "PNG")
        print(f"  ✓ Saved icon-{size}.png")
    
    print("\n✅ All icons generated successfully!")

if __name__ == "__main__":
    try:
        generate_all_icons()
    except ImportError:
        print("❌ Error: PIL (Pillow) is not installed.")
        print("Please install it using: pip install Pillow")
    except Exception as e:
        print(f"❌ Error: {e}")
