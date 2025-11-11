import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const useConfirmationPromt = () => {
  const MySwal = withReactContent(Swal);
  const prompt = ({
    apiType,
    apiName,
    id,
    typeOfDelete,
    request,
    type = "delete",
    data,
  }) => {
    MySwal.fire({
      title: "Are you sure?",
      text: `You want to ${type} your ${typeOfDelete}?`,
      icon: "error",
      showCancelButton: true,
      confirmButtonText: `Yes, ${type} it`,
      cancelButtonText: "No, cancel",
      reverseButtons: true,
    }).then((result) => {
      if (result.isConfirmed) {
        request(apiType, apiName, data);
      } else if (result.isDismissed) {
      }
    });
  };

  return {
    prompt,
  };
};

export default useConfirmationPromt;
