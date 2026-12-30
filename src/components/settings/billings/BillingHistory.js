import React from 'react';
import moment from 'moment';

import { capitalize, toCurrency } from '../../../utils.js';

const BillingHistory = ({ data }) => {
  return (
    <div className="w-full min-w-0 max-w-full">
      <div className="w-full max-w-full overflow-x-auto rounded-lg shadow-md">
        <table className="w-full min-w-[520px] text-left text-sm text-gray-500 dark:text-gray-400">
          <thead className="bg-gray-50 text-xs uppercase text-gray-700 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th scope="col" className="w-2/5 px-3 py-3 sm:px-6">
                Plan
              </th>
              <th scope="col" className="w-1/5 px-3 py-3 sm:px-6">
                Amount
              </th>
              <th scope="col" className="w-1/5 px-3 py-3 sm:px-6">
                Due Date
              </th>
              <th scope="col" className="w-1/5 px-3 py-3 sm:px-6">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b bg-white hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-600">
              <td className="px-3 py-4 font-medium text-gray-900 dark:text-white sm:px-6">
                <span className="block break-words">{`${data?.plan?.planName ?? 'Plan'} Plan`}</span>
              </td>
              <td className="whitespace-nowrap px-3 py-4 font-medium text-gray-900 dark:text-white sm:px-6">
                {toCurrency(
                  data?.payment?.amount ?? data?.plan?.amount,
                  data?.payment?.currency || data?.plan?.currency || 'NGN'
                )}
              </td>
              <td className="whitespace-nowrap px-3 py-4 font-medium text-gray-900 dark:text-white sm:px-6">
                {data?.expiresAt ? moment(data.expiresAt).format('MMM DD, YYYY') : '—'}
              </td>
              <td className="whitespace-nowrap px-3 py-4 font-medium text-gray-900 dark:text-white sm:px-6">
                {capitalize(data?.payment?.status)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BillingHistory;
