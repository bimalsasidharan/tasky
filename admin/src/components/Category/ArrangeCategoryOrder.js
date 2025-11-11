import React, { useEffect, useMemo, useState } from "react";
import useRequest from "../../hooks/useRequest";
import { API } from "../../constant/api";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import { toast } from "react-toastify";
import Loading from "../Loading/Loading";
import Breadcrumb from "../Breadcrumb/Breadcrumb";

const ArrangeCategoryOrder = () => {
  const { request, response, loading } = useRequest();
  const {
    request: requestUpdateOrder,
    response: responseUpdateOrder,
    loading: loadingUpdateOrder,
  } = useRequest();
  useEffect(() => {
    request("GET", `user/category/getcategory?language=${"en"}`);
  }, []);

  const [items, setItems] = useState([]);

  useEffect(() => {
    if (response && response.status === true) {
      setItems(response.data);
    }
  }, [response]);

  const onDragEnd = (result) => {
    const { source, destination } = result;
    if (!destination) {
      return;
    }

    const reorderedItems = Array.from(items);
    const [movedItem] = reorderedItems.splice(source.index, 1);
    reorderedItems.splice(destination.index, 0, movedItem);

  
    setItems(reorderedItems);
  };
  useEffect(() => {
    if (responseUpdateOrder) {
      if (responseUpdateOrder.status == true) {
        toast.success(responseUpdateOrder.message);
      } else {
        toast.success("Somthinwent Wrong please try again");
      }
    }
  }, [responseUpdateOrder]);

  return (
    <>
      <div
        className="content  d-flex flex-column flex-column-fluid"
        id="kt_content"
      >
        <Breadcrumb
          title="Arrange Category"
          links={[{ to: "/", name: "Dashboard" }]}
        />

        <div className="d-flex flex-column-fluid">
          <div className=" container ">
            <div className="row">
              <div className="col-12">
                <div className="card card-custom card-stretch card-shadowless">
                  <div className="card-body">
                    <div
                      className="accordion accordion-solid accordion-toggle-plus"
                      id="accordionExample6"
                    ></div>
                    <div className="px-4 py-4 trending-products__wrapper">
                      <table class="table table-hover">
                        <DragDropContext onDragUpdate={onDragEnd}>
                          <Droppable droppableId="droppable">
                            {(provided) => (
                              <tbody
                                ref={provided.innerRef}
                                {...provided.droppableProps}
                                style={{
                                  padding: 8,
                                  width: 250,
                                  backgroundColor: "#f4f4f4",
                                }}
                              >
                                {items.map((item, index) => (
                                  <Draggable
                                    key={item._id}
                                    draggableId={item._id}
                                    index={index}
                                  >
                                    {(provided) => (
                                      <div
                                        ref={provided.innerRef}
                                        {...provided.draggableProps}
                                        {...provided.dragHandleProps}
                                        style={{
                                         
                                          ...provided.draggableProps.style,
                                        }}
                                      >
                                        <tr key={item?._id}>
                                          <td className="">
                                            <img
                                              src={`${API.PORT}/${item?.image}`}
                                              height={50}
                                              width={80}
                                              alt="coverImage"
                                            />
                                          </td>
                                          <td className="">
                                            <p>{item?.name}</p>
                                          </td>
                                        </tr>
                                      </div>
                                    )}
                                  </Draggable>
                                ))}
                                {provided.placeholder}
                              </tbody>
                            )}
                          </Droppable>
                        </DragDropContext>
                        
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {loadingUpdateOrder ? <Loading /> : ""}
     
    </>
  );
};

export default ArrangeCategoryOrder;
