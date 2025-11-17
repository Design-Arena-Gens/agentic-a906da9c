'use client';

import { useState, useEffect } from 'react';
import WorldMap from '@/components/WorldMap';
import JonesMatrixDisplay from '@/components/JonesMatrixDisplay';
import SeismicChart from '@/components/SeismicChart';
import { TransceiverData } from '@/lib/jonesMatrix';

export default function Home() {
  const [transceivers, setTransceivers] = useState<TransceiverData[]>([]);
  const [earthquake, setEarthquake] = useState<any>(null);
  const [selectedTransceiver, setSelectedTransceiver] = useState<TransceiverData | null>(null);
  const [historyData, setHistoryData] = useState<Array<{
    time: string;
    magnitude: number;
    dopDistance: number;
    transceiverCount: number;
  }>>([]);
  const [isMonitoring, setIsMonitoring] = useState(false);

  // Fetch transceiver data
  const fetchData = async () => {
    try {
      const [transceiversRes, earthquakeRes] = await Promise.all([
        fetch('/api/transceivers'),
        fetch('/api/earthquake/status'),
      ]);

      const transceiversData = await transceiversRes.json();
      const earthquakeData = await earthquakeRes.json();

      setTransceivers(transceiversData);
      setEarthquake(earthquakeData);

      // Update history
      const activeTransceivers = transceiversData.filter(
        (t: TransceiverData) => t.seismicSignature !== null
      );
      const maxMagnitude =
        activeTransceivers.length > 0
          ? Math.max(...activeTransceivers.map((t: TransceiverData) => t.seismicSignature!.magnitude))
          : 0;
      const avgDopDistance =
        activeTransceivers.length > 0
          ? activeTransceivers.reduce((sum: number, t: TransceiverData) => sum + t.seismicSignature!.dopDistance, 0) /
            activeTransceivers.length
          : 0;

      setHistoryData((prev) => {
        const newData = [
          ...prev,
          {
            time: new Date().toLocaleTimeString(),
            magnitude: maxMagnitude,
            dopDistance: avgDopDistance * 100,
            transceiverCount: activeTransceivers.length,
          },
        ];
        return newData.slice(-30); // Keep last 30 points
      });
    } catch (error) {
      console.error('Failed to fetch data:', error);
    }
  };

  // Trigger earthquake
  const triggerEarthquake = async () => {
    try {
      await fetch('/api/earthquake/trigger', { method: 'POST' });
      fetchData();
    } catch (error) {
      console.error('Failed to trigger earthquake:', error);
    }
  };

  // Auto-refresh when monitoring
  useEffect(() => {
    if (isMonitoring) {
      const interval = setInterval(fetchData, 1000);
      return () => clearInterval(interval);
    }
  }, [isMonitoring]);

  // Initial fetch
  useEffect(() => {
    fetchData();
  }, []);

  const activeDetections = transceivers.filter((t) => t.seismicSignature !== null);

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            Earthquake Monitoring System
          </h1>
          <p className="text-gray-400">
            Real-time seismic detection using Jones matrix analysis of long-haul fiber optic transceivers
          </p>
        </div>

        {/* Control Panel */}
        <div className="bg-gray-800 rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex gap-4">
              <button
                onClick={() => setIsMonitoring(!isMonitoring)}
                className={`px-6 py-2 rounded-lg font-semibold transition-colors ${
                  isMonitoring
                    ? 'bg-green-600 hover:bg-green-700'
                    : 'bg-gray-700 hover:bg-gray-600'
                }`}
              >
                {isMonitoring ? '● Monitoring Active' : '○ Start Monitoring'}
              </button>
              <button
                onClick={triggerEarthquake}
                className="px-6 py-2 bg-red-600 hover:bg-red-700 rounded-lg font-semibold transition-colors"
              >
                Simulate Earthquake
              </button>
              <button
                onClick={fetchData}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition-colors"
              >
                Refresh Data
              </button>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-yellow-400">{activeDetections.length}</div>
              <div className="text-sm text-gray-400">Active Detections</div>
            </div>
          </div>

          {earthquake && (
            <div className="mt-4 p-4 bg-red-900/30 border border-red-700 rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-red-400 font-semibold text-lg">
                    ⚠️ EARTHQUAKE IN PROGRESS
                  </div>
                  <div className="text-sm text-gray-300 mt-1">
                    Magnitude: {earthquake.magnitude.toFixed(2)} | Frequency: {earthquake.frequency.toFixed(2)} Hz
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-red-400">
                    {Math.ceil(earthquake.remaining / 1000)}s
                  </div>
                  <div className="text-sm text-gray-400">Remaining</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* World Map */}
        <div className="mb-6">
          <WorldMap transceivers={transceivers} earthquake={earthquake} />
        </div>

        {/* Charts */}
        <div className="mb-6">
          <SeismicChart data={historyData} />
        </div>

        {/* Transceiver Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-gray-800 rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-4">Transceiver Status</h3>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {transceivers.map((trx) => (
                <button
                  key={trx.id}
                  onClick={() => setSelectedTransceiver(trx)}
                  className={`w-full text-left p-4 rounded-lg transition-colors ${
                    trx.seismicSignature
                      ? 'bg-yellow-900/30 border border-yellow-700'
                      : 'bg-gray-700 hover:bg-gray-600'
                  } ${selectedTransceiver?.id === trx.id ? 'ring-2 ring-blue-500' : ''}`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-semibold">{trx.id}</div>
                      <div className="text-sm text-gray-400">{trx.location}</div>
                    </div>
                    {trx.seismicSignature && (
                      <div className="text-right">
                        <div className="text-yellow-400 font-bold">
                          M {trx.seismicSignature.magnitude.toFixed(2)}
                        </div>
                        <div className="text-xs text-gray-400">
                          DOP: {(trx.seismicSignature.dopDistance * 100).toFixed(2)}%
                        </div>
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Jones Matrix Details */}
          <div className="bg-gray-800 rounded-lg p-6">
            <h3 className="text-xl font-semibold mb-4">
              {selectedTransceiver ? `${selectedTransceiver.id} - Jones Matrix` : 'Select a Transceiver'}
            </h3>
            {selectedTransceiver ? (
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-400 mb-1">Location</div>
                  <div className="font-semibold">{selectedTransceiver.location}</div>
                  <div className="text-sm text-gray-500">
                    {selectedTransceiver.lat.toFixed(4)}°, {selectedTransceiver.lon.toFixed(4)}°
                  </div>
                </div>

                <JonesMatrixDisplay
                  matrix={selectedTransceiver.jonesMatrix}
                  label="Current Jones Matrix"
                />

                {selectedTransceiver.seismicSignature && (
                  <div className="bg-yellow-900/20 border border-yellow-700 rounded-lg p-4">
                    <h4 className="text-yellow-400 font-semibold mb-3">
                      ⚠️ Seismic Activity Detected
                    </h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="text-gray-400">Magnitude</div>
                        <div className="text-xl font-bold text-yellow-400">
                          {selectedTransceiver.seismicSignature.magnitude.toFixed(2)}
                        </div>
                      </div>
                      <div>
                        <div className="text-gray-400">Frequency</div>
                        <div className="text-xl font-bold">
                          {selectedTransceiver.seismicSignature.frequency.toFixed(2)} Hz
                        </div>
                      </div>
                      <div>
                        <div className="text-gray-400">DOP Distance</div>
                        <div className="text-xl font-bold">
                          {(selectedTransceiver.seismicSignature.dopDistance * 100).toFixed(2)}%
                        </div>
                      </div>
                      <div>
                        <div className="text-gray-400">Phase</div>
                        <div className="text-xl font-bold">
                          {selectedTransceiver.seismicSignature.phase.toFixed(2)} rad
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center text-gray-500 py-12">
                Click on a transceiver to view details
              </div>
            )}
          </div>
        </div>

        {/* Info Panel */}
        <div className="bg-gray-800 rounded-lg p-6">
          <h3 className="text-xl font-semibold mb-4">System Information</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
            <div>
              <h4 className="text-blue-400 font-semibold mb-2">Technology</h4>
              <p className="text-gray-300">
                Jones matrices represent polarization transformations in fiber optic cables. Seismic
                activity causes strain in the fiber, altering the polarization state of transmitted light.
              </p>
            </div>
            <div>
              <h4 className="text-blue-400 font-semibold mb-2">Detection Method</h4>
              <p className="text-gray-300">
                The system monitors Degree of Polarization (DOP) changes by comparing current Jones
                matrices against baseline references. Anomalies indicate seismic activity.
              </p>
            </div>
            <div>
              <h4 className="text-blue-400 font-semibold mb-2">Network</h4>
              <p className="text-gray-300">
                {transceivers.length} long-haul transceivers distributed globally provide real-time
                monitoring coverage across major tectonic zones.
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
