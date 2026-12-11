import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getUser } from "../api/usersApi";
import Spinner from "../components/Spinner";

function Read() {
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { id } = useParams();

  useEffect(() => {
    setLoading(true);
    setError("");
    getUser(id)
      .then((res) => {
        setData(res.data);
      })
      .catch((err) => {
        console.error(err);
        setError("Failed to load user details.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [id]);

  return (
    <div className="flex justify-center items-center h-screen">
      <div className="bg-white rounded-lg overflow-hidden shadow-lg w-full max-w-lg">
        <h3 className="text-xl font-semibold text-center bg-gray-200 py-4">
          Details of User
        </h3>
        <div className="px-6 py-4">
          {loading ? (
            <div className="flex justify-center items-center py-8 text-gray-600">
              <Spinner />
              <span className="ml-3 italic">Loading details...</span>
            </div>
          ) : error ? (
            <div className="mb-4 text-center text-red-600">{error}</div>
          ) : (
            <>
              <div className="mb-4">
                <strong>Name:</strong> {data.name}
              </div>
              <div className="mb-4">
                <strong>Email:</strong> {data.email}
              </div>
              <div className="mb-4">
                <strong>Mobile:</strong> {data.phone}
              </div>
              <div className="mb-4">
                <strong>Address:</strong> {data.address}
              </div>
              <div className="mb-4">
                <strong>Message:</strong> {data.message}
              </div>
            </>
          )}
          <div className="flex justify-between">
            {!loading && !error && (
              <Link
                to={`/update/${id}`}
                className="inline-block bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
              >
                Update
              </Link>
            )}
            <Link
              to={"/"}
              className="inline-block bg-gray-500 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded ml-auto"
            >
              Close
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Read;
