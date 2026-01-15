import CompanyCodeDataUtils from '../../components/utils/CompanyCodeDataUtils';
const DeliveryPriority = () => {
  const config = {
    tableName: 'DeliveryPriority',
    title: 'Delivery Priorities',
    singularTitle: '',
    codePrefix: 'DELP',
    codeField: 'DeliveryPriorityCode',
    nameField: 'DeliveryPriority',
    placeholder: 'e.g., High Priority, Standard, Express, Next Day'
  };

  return <CompanyCodeDataUtils config={config} />;
};

export default DeliveryPriority;