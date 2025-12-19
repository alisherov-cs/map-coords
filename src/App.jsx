import * as L from "leaflet";
import "@geoman-io/leaflet-geoman-free";
import { useEffect, useRef, useState } from "react";
import { MapEditorControls } from "./controls";
import { MapContainer, TileLayer } from "react-leaflet";
import { filter, forEach, isEqual, map } from "lodash";
import { Button, Form, Input, Select } from "antd";
import { CopyOutlined } from "@ant-design/icons";

const initialPolygonCoords = [
  [41.542794087837066, 60.60770988464356],
  [41.5670645352853, 60.60770988464356],
  [41.5670645352853, 60.629339218139656],
  [41.542794087837066, 60.629339218139656],
];
const initialPolygonColor = "#1677ff";

function App() {
  const mapRef = useRef(null);
  const [edit, setEdit] = useState(false);
  const [dragMove, setDragMove] = useState(false);
  const [activePolygon, setActivePolygon] = useState(null);
  const [polygons, setPolygons] = useState([]);
  const [polygonColor, setPolygonColor] = useState();
  const [city, setCity] = useState("");
  const [name, setName] = useState("");
  const [res, setRes] = useState("");

  useEffect(() => {
    if (!mapRef.current) return;

    forEach(polygons, (polygon) => {
      if (isEqual(polygon, activePolygon) && edit) {
        polygon.pm.enable();
      } else {
        polygon.pm.disable();
      }

      if (isEqual(polygon, activePolygon) && dragMove) {
        polygon.pm.enableLayerDrag();
      } else {
        polygon.pm.disableLayerDrag();
      }

      polygon.addTo(mapRef.current);
    });
  }, [mapRef, polygons, activePolygon, edit, dragMove]);

  useEffect(() => {
    if (!activePolygon) return;

    forEach(polygons, (polygon) => {
      if (isEqual(polygon, activePolygon)) {
        if (edit) {
          polygon.pm.enable();
        } else {
          polygon.pm.disable();
        }

        if (dragMove) {
          polygon.pm.enableLayerDrag();
        } else {
          polygon.pm.disableLayerDrag();
        }

        polygon.setStyle({
          weight: 4,
        });
        polygon.bringToFront();
      } else {
        polygon.pm.disable();
        polygon.pm.disableLayerDrag();
        polygon.setStyle({
          weight: 2,
        });
        polygon.bringToBack();
      }
    });
  }, [polygons, activePolygon, edit, dragMove]);

  useEffect(() => {
    activePolygon?.setStyle({
      color: polygonColor,
      fillColor: polygonColor,
    });
  }, [polygonColor, activePolygon]);

  const createPolygon = () => {
    if (!mapRef.current) return;

    const polygon = L.polygon(initialPolygonCoords, {
      color: initialPolygonColor,
      fillColor: initialPolygonColor,
      fillOpacity: 0.4,
    }).addTo(mapRef.current);
    mapRef.current.flyToBounds(initialPolygonCoords);
    setPolygons((prev) => [...prev, polygon]);

    polygon.on("click", (e) => {
      if (activePolygon === polygon) return;

      setActivePolygon(polygon);
      setPolygonColor(e.target.options.color);
    });
  };

  const toggleEdit = () => {
    if (!activePolygon) return;

    if (dragMove) {
      setDragMove(false);
      forEach(polygons, (polygon) => polygon.pm.disableLayerDrag());
    }

    setEdit((prev) => !prev);

    forEach(polygons, (polygon) => {
      if (isEqual(polygon, activePolygon) && !edit) {
        polygon.pm.enable();
      } else {
        polygon.pm.disable();
      }
    });
  };

  const toggleDragMove = () => {
    if (!activePolygon) return;

    if (edit) {
      setEdit(false);
      forEach(polygons, (polygon) => polygon.pm.disable());
    }

    setDragMove((prev) => !prev);

    forEach(polygons, (polygon) => {
      if (isEqual(polygon, activePolygon) && !dragMove) {
        polygon.pm.enableLayerDrag();
      } else {
        polygon.pm.disableLayerDrag();
      }
    });
  };

  const deletePolygon = () => {
    if (!activePolygon) return;

    activePolygon.remove();
    setEdit(false);
    setDragMove(false);
    setActivePolygon(null);
    setPolygons((prev) =>
      filter(prev, (polygon) => !isEqual(polygon, activePolygon))
    );
  };

  const clearPolygons = () => {
    if (!mapRef.current) return;

    mapRef.current.pm.getGeomanLayers().forEach((layer) => layer.remove());
    setEdit(false);
    setDragMove(false);
    setActivePolygon(null);
    forEach(polygons, (polygon) => polygon.remove());
    setPolygons([]);
  };

  const changeColor = (value) => {
    setPolygonColor(value.toHexString());
  };

  const getData = () => {
    const coords = map(polygons, (polygon) => polygon.getLatLngs());
    const formatted = map(coords, (coord) =>
      map(coord, (item) => map(item, (each) => [each?.lat, each?.lng]))
    );

    const res = {
      city,
      uz: { name },
      color: polygonColor ?? initialPolygonColor,
      coords: formatted,
    };

    setRes(JSON.stringify(res, null, 2));
  };

  const copy = async () => {
    await navigator.clipboard.writeText(`
      \`\`\`json
      ${res}
      \`\`\`
      `);
  };

  const clear = () => {
    setPolygons([]);
    setPolygonColor(initialPolygonColor);
    setName("");
    setCity("");
    setRes("");
    clearPolygons();
  };

  return (
    <div className="flex">
      <MapContainer
        className="relative w-1/2 h-screen"
        center={[41.56049205298873, 60.62002954001649]}
        zoom={13}
        whenReady={(e) => {
          mapRef.current = e.target;
        }}
      >
        <TileLayer url={"https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"} />
        <MapEditorControls
          activePolygon={activePolygon}
          active={{
            edit,
            dragMove,
          }}
          onAdd={createPolygon}
          onEdit={toggleEdit}
          onDragMove={toggleDragMove}
          pickedColor={polygonColor}
          onChangeColor={changeColor}
          onClear={clearPolygons}
          onDelete={deletePolygon}
        />
      </MapContainer>
      <div className="w-1/2 p-2 flex flex-col gap-2">
        <Form.Item label="Tuman">
          <Select
            value={city}
            onChange={(value) => setCity(value)}
            placeholder="Tuman"
            options={[
              "urganch",
              "xiva",
              "bogot",
              "gurlan",
              "xonqa",
              "qoshkopir",
              "tupraqqala",
              "shovot",
              "yangiariq",
              "yangibozor",
            ].map((i) => ({ label: i, value: i }))}
          />
        </Form.Item>
        <Form.Item label="Mahhalla nomi">
          <Input
            placeholder="Mahhalla nomi"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </Form.Item>
        <div className="flex items-center gap-x-4">
          <Button type="primary" onClick={getData} className="flex-1">
            Malumotlarni olish
          </Button>
          <Button danger type="primary" onClick={clear} className="flex-1">
            tozalash
          </Button>
        </div>
        <div className="flex-1 border p-4 relative">
          <pre>{res}</pre>
          <CopyOutlined
            className="absolute top-4 right-4 p-2 cursor-pointer"
            onClick={copy}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
