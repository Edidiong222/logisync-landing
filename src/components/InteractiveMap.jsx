import React, { useRef, useEffect } from 'react';

export default function InteractiveMap({ simState, progress = 0 }) {
  const canvasRef = useRef(null);

  // Constants for map nodes
  const customerPos = { x: 100, y: 300 }; // Pickup origin
  const dropoffPos = { x: 380, y: 120 };  // Dropoff destination
  const driverInitialPos = { x: 250, y: 380 }; // Initial position of driver (nearby)

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationId;
    let pulseRadius = 0;
    
    const drawMap = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // 1. Draw Grid
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.lineWidth = 1;
      const gridSize = 40;
      for (let x = 0; x < canvas.width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // 2. Draw mock roads/lanes
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      const roadPath = [
        { x: 50, y: 300 },
        customerPos,
        { x: 220, y: 300 },
        { x: 220, y: 120 },
        dropoffPos,
        { x: 450, y: 120 }
      ];

      ctx.beginPath();
      ctx.moveTo(roadPath[0].x, roadPath[0].y);
      for (let i = 1; i < roadPath.length; i++) {
        ctx.lineTo(roadPath[i].x, roadPath[i].y);
      }
      ctx.stroke();

      // Road dash line inside
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.15)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.stroke();
      ctx.setLineDash([]); // Reset dash

      // 3. Draw matching radar pulse if matching
      if (simState === 'searching') {
        pulseRadius = (pulseRadius + 1.5) % 150;
        ctx.beginPath();
        ctx.arc(customerPos.x, customerPos.y, pulseRadius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(59, 130, 246, ${1 - pulseRadius / 150})`;
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.beginPath();
        ctx.arc(customerPos.x, customerPos.y, pulseRadius * 0.5, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(59, 130, 246, ${Math.max(0, 0.5 - pulseRadius / 300)})`;
        ctx.stroke();
      }

      // 4. Draw Route line between pickup & dropoff if active/transit/completed
      if (['in_transit', 'completed', 'negotiating', 'accepted'].includes(simState)) {
        ctx.strokeStyle = simState === 'completed' ? 'rgba(16, 185, 129, 0.4)' : 'rgba(59, 130, 246, 0.4)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(customerPos.x, customerPos.y);
        ctx.lineTo(220, 300);
        ctx.lineTo(220, 120);
        ctx.lineTo(dropoffPos.x, dropoffPos.y);
        ctx.stroke();
      }

      // 5. Draw Pickup Point (Customer)
      ctx.fillStyle = '#3b82f6';
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#3b82f6';
      ctx.beginPath();
      ctx.arc(customerPos.x, customerPos.y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0; // Reset shadow

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 9px sans-serif';
      ctx.fillText('A', customerPos.x - 3, customerPos.y + 3);

      // 6. Draw Dropoff Point (Destination)
      ctx.fillStyle = '#ef4444';
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#ef4444';
      ctx.beginPath();
      ctx.arc(dropoffPos.x, dropoffPos.y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0; // Reset shadow

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 9px sans-serif';
      ctx.fillText('B', dropoffPos.x - 3, dropoffPos.y + 3);

      // 7. Calculate and Draw Driver position
      let driverX = driverInitialPos.x;
      let driverY = driverInitialPos.y;
      let showDriver = true;

      if (simState === 'idle') {
        showDriver = false;
      } else if (simState === 'searching' || simState === 'negotiating') {
        // Driver is parked or slowly drifting nearby
        driverX = driverInitialPos.x + Math.sin(Date.now() / 1000) * 8;
        driverY = driverInitialPos.y + Math.cos(Date.now() / 1000) * 8;
      } else if (simState === 'accepted') {
        // Driver heading to pickup (customer Pos)
        // Let's interpolate from initial pos to customer pos based on a mock time loop
        const t = (Date.now() % 5000) / 5000; 
        driverX = driverInitialPos.x + (customerPos.x - driverInitialPos.x) * t;
        driverY = driverInitialPos.y + (customerPos.y - driverInitialPos.y) * t;
      } else if (simState === 'in_transit') {
        // Driver is moving from customer to dropoff along the route
        // Path details: customer(100, 300) -> turn(220, 300) -> turn(220, 120) -> dropoff(380, 120)
        // Total distance is split into 3 segments
        const p = progress / 100;
        if (p < 0.33) {
          const segP = p / 0.33;
          driverX = customerPos.x + (220 - customerPos.x) * segP;
          driverY = customerPos.y;
        } else if (p < 0.66) {
          const segP = (p - 0.33) / 0.33;
          driverX = 220;
          driverY = 300 + (120 - 300) * segP;
        } else {
          const segP = (p - 0.66) / 0.34;
          driverX = 220 + (dropoffPos.x - 220) * segP;
          driverY = 120;
        }
      } else if (simState === 'completed') {
        driverX = dropoffPos.x;
        driverY = dropoffPos.y;
      }

      if (showDriver) {
        ctx.fillStyle = '#10b981';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#10b981';
        ctx.beginPath();
        ctx.arc(driverX, driverY, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0; // Reset shadow

        // Small indicator label
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 8px monospace';
        ctx.fillText('🚗', driverX - 5, driverY + 3);
      }

      animationId = requestAnimationFrame(drawMap);
    };

    drawMap();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [simState, progress]);

  return (
    <div className="map-panel glass-card">
      <div className="map-overlay-info">
        <h4>
          <span className={`pulse-dot anim ${simState === 'searching' || simState === 'negotiating' ? 'warning' : simState === 'in_transit' ? 'primary' : ''}`} />
          Geospatial Proximity
        </h4>
        {simState === 'idle' && <p>Awaiting customer booking parameters to trigger automated routing engine.</p>}
        {simState === 'searching' && <p>Querying spatial database index (PostGIS GIST) for closest online driver within 5km...</p>}
        {simState === 'negotiating' && <p>Nearest driver found (ID: drv_901a). 4-Minute cascade timer active. Awaiting chat negotiation outcome.</p>}
        {simState === 'accepted' && <p>Terms locked. Driver is en route to pickup vector. Requesting 4-digit OTP from customer.</p>}
        {simState === 'in_transit' && <p>In Transit. Streaming coordinates (5-10s intervals) over FastAPI WebSockets connection.</p>}
        {simState === 'completed' && <p>Recipient OTP verified. Escrow wallet split executed (95% driver, 5% clearinghouse fee).</p>}
      </div>
      <canvas 
        ref={canvasRef} 
        width={480} 
        height={400} 
        style={{ width: '100%', height: '100%', display: 'block' }}
      />
    </div>
  );
}
