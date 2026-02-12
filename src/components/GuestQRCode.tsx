import React from 'react';
import { QRCodeSVG } from 'qrcode.react';

interface GuestQRCodeProps {
  guestId: string;
  guestName: string;
  checkIn: string;
  checkOut: string;
  unitNumber: string;
}

const GuestQRCode: React.FC<GuestQRCodeProps> = ({
  guestId,
  guestName,
  checkIn,
  checkOut,
  unitNumber,
}) => {
  // Create a secure access token that includes guest information
  const accessData = {
    id: guestId,
    name: guestName,
    checkIn,
    checkOut,
    unit: unitNumber,
    timestamp: Date.now(),
  };

  // Convert the data to a JSON string
  const qrData = JSON.stringify(accessData);

  return (
    <div className="flex flex-col items-center">
      <div className="bg-white p-8 rounded-lg shadow-lg">
        <QRCodeSVG
          value={qrData}
          size={256}
          level="H"
          includeMargin={true}
          imageSettings={{
            src: "/logo.png",
            x: undefined,
            y: undefined,
            height: 24,
            width: 24,
            excavate: true,
          }}
        />
      </div>
      <div className="mt-4 text-center">
        <p className="text-sm font-medium text-gray-900">{guestName}</p>
        <p className="text-xs text-gray-500">Unit {unitNumber}</p>
        <div className="mt-2 text-xs text-gray-500">
          <p>Valid from: {new Date(checkIn).toLocaleString()}</p>
          <p>Valid until: {new Date(checkOut).toLocaleString()}</p>
        </div>
      </div>
    </div>
  );
};

export default GuestQRCode; 