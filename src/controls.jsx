import {
  BorderOutlined,
  ClearOutlined,
  DeleteOutlined,
  DragOutlined,
  EditOutlined,
  HighlightOutlined,
} from "@ant-design/icons";
import { Button, ColorPicker, Divider } from "antd";
import clsx from "clsx";

export const MapEditorControls = ({
  activePolygon,
  onAdd,
  onEdit,
  onDelete,
  onDragMove,
  pickedColor,
  onChangeColor,
  onClear,
  active: { edit, dragMove },
}) => {
  return (
    <div
      className={clsx(
        "absolute z-999! bg-white p-2 flex items-center gap-x-2 rounded-xl top-2 right-2"
      )}
    >
      <Button onClick={onAdd}>
        <BorderOutlined />
      </Button>
      <Button active={dragMove} onClick={onDragMove}>
        <DragOutlined />
      </Button>
      {activePolygon && (
        <>
          <Divider orientation="vertical" className="h-5! m-0!" />
          <Button active={edit} onClick={onEdit}>
            <EditOutlined />
          </Button>
          <ColorPicker value={pickedColor} onChange={onChangeColor}>
            <Button>
              <HighlightOutlined />
            </Button>
          </ColorPicker>
          <Button onClick={onDelete}>
            <DeleteOutlined />
          </Button>
          <Divider orientation="vertical" className="h-5! m-0!" />
        </>
      )}
      <Button onClick={onClear}>
        <ClearOutlined />
      </Button>
    </div>
  );
};
