import { useState, useRef } from 'react';
import './ColorPicker.css';

const ColorPicker = () => {
  const [color, setColor] = useState({ h: 270, s: 67, v: 65 });
  const [dragging, setDragging] = useState(null);

  const saturationRef = useRef(null);
  const hueRef = useRef(null);

  // Predefined color swatches
  const swatches = [
    '#FFFFFF',
    '#FFB5BA',
    '#D4B5E4',
    '#B5E4D4',
    '#FFFACD',
    '#F5F5DC',
    '#D0D0D0'
  ];

  // HSV to RGB conversion
  const hsvToRgb = (h, s, v) => {
    s = s / 100;
    v = v / 100;
    const c = v * s;
    const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = v - c;
    let r, g, b;

    if (h >= 0 && h < 60) {
      r = c; g = x; b = 0;
    } else if (h >= 60 && h < 120) {
      r = x; g = c; b = 0;
    } else if (h >= 120 && h < 180) {
      r = 0; g = c; b = x;
    } else if (h >= 180 && h < 240) {
      r = 0; g = x; b = c;
    } else if (h >= 240 && h < 300) {
      r = x; g = 0; b = c;
    } else {
      r = c; g = 0; b = x;
    }

    return {
      r: Math.round((r + m) * 255),
      g: Math.round((g + m) * 255),
      b: Math.round((b + m) * 255)
    };
  };

  // RGB to Hex conversion
  const rgbToHex = (r, g, b) => {
    return '#' + [r, g, b].map(x => {
      const hex = x.toString(16).toUpperCase();
      return hex.length === 1 ? '0' + hex : hex;
    }).join('');
  };

  // RGB to HSV conversion
  const rgbToHsv = (r, g, b) => {
    r /= 255;
    g /= 255;
    b /= 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const diff = max - min;

    let h = 0;
    const s = max === 0 ? 0 : (diff / max) * 100;
    const v = max * 100;

    if (diff !== 0) {
      if (max === r) {
        h = 60 * (((g - b) / diff) % 6);
      } else if (max === g) {
        h = 60 * ((b - r) / diff + 2);
      } else {
        h = 60 * ((r - g) / diff + 4);
      }
    }

    if (h < 0) h += 360;

    return { h: Math.round(h), s: Math.round(s), v: Math.round(v) };
  };

  // Get current RGB values
  const rgb = hsvToRgb(color.h, color.s, color.v);
  const hexColor = rgbToHex(rgb.r, rgb.g, rgb.b);

  // Handle saturation/value box interaction
  const handleSaturationMouseDown = (e) => {
    setDragging('saturation');
    updateSaturation(e);
  };

  const updateSaturation = (e) => {
    if (!saturationRef.current) return;

    const rect = saturationRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const y = Math.max(0, Math.min(e.clientY - rect.top, rect.height));

    const s = (x / rect.width) * 100;
    const v = (1 - y / rect.height) * 100;

    setColor({ ...color, s, v });
  };

  // Handle hue slider interaction
  const handleHueMouseDown = (e) => {
    setDragging('hue');
    updateHue(e);
  };

  const updateHue = (e) => {
    if (!hueRef.current) return;

    const rect = hueRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(e.clientX - rect.left, rect.width));
    const h = (x / rect.width) * 360;

    setColor({ ...color, h });
  };

  // Handle mouse move and up
  const handleMouseMove = (e) => {
    if (dragging === 'saturation') {
      updateSaturation(e);
    } else if (dragging === 'hue') {
      updateHue(e);
    }
  };

  const handleMouseUp = () => {
    setDragging(null);
  };

  // Handle swatch click
  const handleSwatchClick = (hex) => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    const hsv = rgbToHsv(r, g, b);
    setColor(hsv);
  };

  return (
    <div
      className="color-picker-container"
      style={{ backgroundColor: hexColor }}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      <div className="color-picker">
        {/* Saturation/Value Box */}
        <div
          ref={saturationRef}
          className="saturation-box"
          onMouseDown={handleSaturationMouseDown}
          style={{
            backgroundColor: `hsl(${color.h}, 100%, 50%)`
          }}
        >
          <div className="saturation-white"></div>
          <div className="saturation-black"></div>
          <div
            className="saturation-handle"
            style={{
              left: `${color.s}%`,
              top: `${100 - color.v}%`,
              backgroundColor: hexColor
            }}
          />
        </div>

        {/* Controls */}
        <div className="controls">
          {/* Eyedropper button */}
          <div className="eyedropper-button" style={{ backgroundColor: hexColor }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
              <path d="M20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L5,15.25L5,19L8.75,19L20.71,7.04C21.1,6.65 21.1,6 20.71,5.63Z" />
            </svg>
          </div>

          <div className='control'>
            {/* Hue Slider */}
            <div
              ref={hueRef}
              className="hue-slider"
              onMouseDown={handleHueMouseDown}
            >
              <div
                className="hue-handle"
                style={{
                  left: `${(color.h / 360) * 100}%`,
                  backgroundColor: hexColor
                }}
              />
            </div>

            {/* Color Swatches */}
            <div className="swatches">
              {swatches.map((swatch, index) => (
                <div
                  key={index}
                  className="swatch"
                  style={{ backgroundColor: swatch }}
                  onClick={() => handleSwatchClick(swatch)}
                />
              ))}
            </div>
          </div>

        </div>

        {/* Color Values */}
        <div className="color-values">
          <div className="value-item hex">
            <div className="value-label">HEX</div>
            <div className="value-box">{hexColor}</div>
          </div>
          <div className="value-item rgb-group">
            <div className="rgb-labels">
              <div className="value-label">R</div>
              <div className="value-label">G</div>
              <div className="value-label">B</div>
            </div>
            <div className="rgb-container">
              <div className="rgb-item">{rgb.r}</div>
              <div className="rgb-item">{rgb.g}</div>
              <div className="rgb-item">{rgb.b}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ColorPicker;
